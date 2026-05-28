from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional, List, Dict, Any
import datetime
from database.db import get_db
from models.user import User
from models.review import Review
from schemas.review_schema import ReviewCreate, ReviewUpdateTitle, ReviewOut
from services.groq_service import review_code
from middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/api/reviews", tags=["Reviews"])

@router.get("/analytics/dashboard")
def get_dashboard_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user.id
    
    # 1. Total Reviews
    total_reviews = db.query(Review).filter(Review.user_id == user_id).count()
    
    # 2. Aggregate statistics: total security, total suggestions, avg score
    stats = db.query(
        func.sum(Review.security_issues).label("total_security"),
        func.sum(Review.suggestions).label("total_suggestions"),
        func.avg(Review.score).label("avg_score")
    ).filter(Review.user_id == user_id).first()
    
    total_security = int(stats.total_security or 0)
    total_suggestions = int(stats.total_suggestions or 0)
    avg_score = round(float(stats.avg_score), 2) if stats.avg_score is not None else 0.0
    
    # Also sum bugs for stats
    bugs_stat = db.query(func.sum(Review.bugs_found)).filter(Review.user_id == user_id).scalar() or 0
    
    # 3. Language breakdown (pie chart)
    languages_query = db.query(
        Review.language,
        func.count(Review.id).label("count")
    ).filter(Review.user_id == user_id).group_by(Review.language).all()
    
    language_stats = [{"language": lang, "count": count} for lang, count in languages_query]
    
    # 4. Weekly review trends (past 7 days)
    seven_days_ago = datetime.datetime.utcnow() - datetime.timedelta(days=7)
    trends_query = db.query(
        func.date(Review.created_at).label("date"),
        func.count(Review.id).label("count"),
        func.avg(Review.score).label("avg_score")
    ).filter(Review.user_id == user_id, Review.created_at >= seven_days_ago)\
     .group_by(func.date(Review.created_at))\
     .order_by("date").all()
     
    trends = []
    for t in trends_query:
        # t.date is a string in SQLite (YYYY-MM-DD)
        trends.append({
            "date": str(t.date),
            "count": int(t.count),
            "avg_score": round(float(t.avg_score), 2) if t.avg_score else 0.0
        })
        
    # If trends list is empty, populate with recent review records chronologically
    if not trends:
        recent_reviews = db.query(Review).filter(Review.user_id == user_id).order_by(Review.created_at.desc()).limit(7).all()
        recent_reviews.reverse() # chronologically ascending for chart
        trends = [{
            "date": r.created_at.strftime("%b %d"),
            "count": 1,
            "avg_score": float(r.score)
        } for r in recent_reviews]

    return {
        "total_reviews": total_reviews,
        "total_security_issues": total_security,
        "total_optimized": total_suggestions,
        "total_bugs": int(bugs_stat),
        "average_score": avg_score,
        "language_stats": language_stats,
        "trends": trends
    }

@router.post("/create", response_model=ReviewOut)
async def create_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        ai_result = await review_code(review_in.code_content, review_in.language)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process AI code review: {str(e)}"
        )
    
    bugs_list = ai_result.get("bugs", [])
    opts_list = ai_result.get("optimizations", [])
    secs_list = ai_result.get("security_issues", [])
    
    bugs_count = len(bugs_list) if isinstance(bugs_list, list) else (1 if bugs_list else 0)
    opts_count = len(opts_list) if isinstance(opts_list, list) else (1 if opts_list else 0)
    secs_count = len(secs_list) if isinstance(secs_list, list) else (1 if secs_list else 0)
    score_val = ai_result.get("score", 7)
    
    new_review = Review(
        user_id=current_user.id,
        title=review_in.title,
        language=review_in.language,
        code_content=review_in.code_content,
        ai_feedback=ai_result,
        score=int(score_val),
        bugs_found=bugs_count,
        suggestions=opts_count,
        security_issues=secs_count,
        is_bookmarked=False
    )
    
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    return new_review

@router.get("/all")
def get_all_reviews(
    search: Optional[str] = None,
    language: Optional[str] = None,
    is_bookmarked: Optional[bool] = None,
    page: int = 1,
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Review).filter(Review.user_id == current_user.id)
    
    if search:
        query = query.filter(
            (Review.title.ilike(f"%{search}%")) | 
            (Review.code_content.ilike(f"%{search}%"))
        )
        
    if language:
        query = query.filter(Review.language == language)
        
    if is_bookmarked is not None:
        query = query.filter(Review.is_bookmarked == is_bookmarked)
        
    total = query.count()
    query = query.order_by(Review.created_at.desc())
    
    offset = (page - 1) * limit
    reviews = query.offset(offset).limit(limit).all()
    
    return {
        "reviews": reviews,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": (total + limit - 1) // limit if total > 0 else 1
    }

@router.get("/{id}", response_model=ReviewOut)
def get_review_by_id(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == id, Review.user_id == current_user.id).first()
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review report not found"
        )
    return review

@router.put("/update/{id}", response_model=ReviewOut)
def update_review_title(
    id: int,
    update_in: ReviewUpdateTitle,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == id, Review.user_id == current_user.id).first()
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review report not found"
        )
    
    review.title = update_in.title
    db.commit()
    db.refresh(review)
    return review

@router.delete("/delete/{id}")
def delete_review(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == id, Review.user_id == current_user.id).first()
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review report not found"
        )
    
    db.delete(review)
    db.commit()
    return {"message": "Review report deleted successfully"}

@router.put("/bookmark/{id}", response_model=ReviewOut)
def toggle_bookmark_review(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == id, Review.user_id == current_user.id).first()
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review report not found"
        )
    
    review.is_bookmarked = not review.is_bookmarked
    db.commit()
    db.refresh(review)
    return review
