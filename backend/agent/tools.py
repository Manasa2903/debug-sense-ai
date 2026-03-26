# DebugSense AI — Agent Tools
import urllib.request
import urllib.parse
import json
import gzip


def search_stackoverflow(query: str) -> dict:
    """Search Stack Overflow for questions related to an error or programming problem.

    Args:
        query: The error message or programming question to search for.

    Returns:
        A dict with top matching Stack Overflow questions including titles, links, and answer counts.
    """
    params = urllib.parse.urlencode({
        "order": "desc",
        "sort": "relevance",
        "q": query,
        "site": "stackoverflow",
        "pagesize": 5,
        "filter": "!nNPvSNdWme",  # includes is_answered, answer_count, score
    })
    url = f"https://api.stackexchange.com/2.3/search/advanced?{params}"

    try:
        req = urllib.request.Request(url, headers={"Accept-Encoding": "gzip"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            raw = resp.read()
            body = gzip.decompress(raw) if resp.info().get("Content-Encoding") == "gzip" else raw
            data = json.loads(body)

        results = [
            {
                "title": item["title"],
                "link": item["link"],
                "score": item.get("score", 0),
                "is_answered": item.get("is_answered", False),
                "answer_count": item.get("answer_count", 0),
            }
            for item in data.get("items", [])
        ]
        return {"results": results, "query": query, "found": len(results) > 0}
    except Exception as e:
        return {"results": [], "query": query, "found": False, "error": str(e)}
