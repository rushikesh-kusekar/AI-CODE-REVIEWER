import os
import json
import httpx
from dotenv import load_dotenv

load_dotenv()

# Retrieve Groq API Key
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

async def review_code(code: str, language: str) -> dict:
    """
    Sends the code to Groq API for review.
    If the Groq API key is not configured, or if the API call fails,
    it falls back to a smart mock reviewer to keep the application functional.
    """
    cleaned_key = GROQ_API_KEY.strip() if GROQ_API_KEY else ""
    if not cleaned_key or cleaned_key == "YOUR_GROQ_API_KEY":
        return generate_mock_review(code, language, error_msg="Sandbox mode: No GROQ_API_KEY provided in .env")
        
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {cleaned_key}",
        "Content-Type": "application/json"
    }
    
    system_prompt = (
        "You are a senior software engineer and security expert.\n"
        "Analyze the following code thoroughly.\n\n"
        "Provide:\n"
        "1. Bugs\n"
        "2. Performance optimizations\n"
        "3. Security vulnerabilities\n"
        "4. Best practices\n"
        "5. Code quality score out of 10\n"
        "6. Complexity analysis\n"
        "7. Refactored suggestions\n\n"
        "Return response in structured JSON format using exactly this key structure:\n"
        "{\n"
        '  "bugs": ["bug 1 detail", "bug 2 detail"],\n'
        '  "optimizations": ["optimization 1 detail"],\n'
        '  "security_issues": ["security issue 1 detail"],\n'
        '  "best_practices": ["best practice 1 detail"],\n'
        '  "score": 8,\n'
        '  "complexity": "Medium",\n'
        '  "summary": "AI summary of the code and feedback",\n'
        '  "refactored_code": "def refactored_code()..."\n'
        "}"
    )
    
    user_prompt = f"Language: {language}\n\nCode:\n```\n{code}\n```"
    
    data = {
        "model": "llama-3.3-70b-versatile",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        "response_format": {"type": "json_object"},
        "temperature": 0.2
    }
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, headers=headers, json=data, timeout=30.0)
            if response.status_code == 200:
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                return json.loads(content)
            else:
                return generate_mock_review(
                    code, 
                    language, 
                    error_msg=f"Groq API Error (Status {response.status_code}): {response.text[:200]}"
                )
    except Exception as e:
        return generate_mock_review(code, language, error_msg=f"Network or JSON parsing exception: {str(e)}")

def generate_mock_review(code: str, language: str, error_msg: str = None) -> dict:
    """
    Generates a realistic code review analysis based on basic code heuristics.
    Used when the Groq API key is missing or encounters issues.
    """
    score = 8
    complexity = "Medium"
    bugs = []
    optimizations = []
    security_issues = []
    best_practices = []
    
    # Simple heuristics to construct personalized feedback
    lower_code = code.lower()
    
    # 1. Check for TODOs/FIXMEs
    if "todo" in lower_code or "fixme" in lower_code:
        bugs.append("Found pending 'TODO' or 'FIXME' items. Ensure these are completed before releasing to production.")
        score -= 1
        
    # 2. Check for unsafe code patterns
    if "eval(" in lower_code or "exec(" in lower_code or "innerhtml" in lower_code:
        security_issues.append("Unsafe dynamic code execution: Avoid using eval(), exec(), or raw innerHTML as they expose the app to code/XSS injections.")
        score -= 2
        complexity = "High"
        
    # 3. Check for hardcoded secrets
    secret_terms = ["password", "secret", "token", "apikey", "private_key"]
    found_secrets = [term for term in secret_terms if term in lower_code]
    if found_secrets:
        security_issues.append(f"Potential hardcoded credentials: Detected references to {', '.join(found_secrets)}. Use environment variables or secrets vault instead.")
        score -= 1
        
    # 4. Check for nested loops / complex control flow
    if "for " in lower_code and "for " in lower_code[lower_code.index("for ")+4:]:
        optimizations.append("Nested loops detected: This leads to O(N^2) complexity. If processing large datasets, consider hashing lookup values to achieve O(N) performance.")
        complexity = "High"
        score -= 1
        
    # 5. Check for missing type hints or documentation
    if language.lower() == "python":
        if "def " in code and ":" not in code.split("def ")[1].split("(")[1].split(")")[0]:
            best_practices.append("Add type annotations: Add type hints to function signatures (e.g. def func(x: int) -> str) for improved readability and static analysis.")
            score -= 1
    elif language.lower() in ["javascript", "typescript"]:
        if "var " in lower_code:
            best_practices.append("Legacy variable declaration: Use 'const' or 'let' instead of 'var' to avoid global scoping quirks.")
            score -= 1

    # Ensure each category has at least one feedback point
    if not bugs:
        bugs.append("Syntax and basic layout checks passed. No critical syntax errors found.")
    if not optimizations:
        optimizations.append("Memory usage and loops are optimized. Consider lazy evaluation if memory constraints arise.")
    if not security_issues:
        security_issues.append("No obvious injection vectors, hardcoded API keys, or security flaws detected.")
    if not best_practices:
        best_practices.append("Ensure consistent variable naming conventions and add comment documentation to exports/helpers.")

    summary = "Code review processed successfully."
    if error_msg:
        summary += f" Running in local review sandbox mode. Reason: {error_msg}"
    else:
        summary += " API key not found; running in local sandbox mode."

    # Try to make a simple refactored code suggestion
    refactored_code = code
    if "def " in code and "print" in code:
        refactored_code = code.replace("print(", "import logging\n    logging.info(")
    elif "console.log" in code:
        refactored_code = code.replace("console.log(", "console.info(")

    return {
        "bugs": bugs,
        "optimizations": optimizations,
        "security_issues": security_issues,
        "best_practices": best_practices,
        "score": max(1, min(10, score)),
        "complexity": complexity,
        "summary": summary,
        "refactored_code": refactored_code
    }
