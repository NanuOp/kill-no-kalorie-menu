from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class StandardPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 50


def page_params(request, default_size: int = 20) -> tuple[int, int]:
    try:
        page = max(1, int(request.query_params.get("page", 1)))
    except (TypeError, ValueError):
        page = 1
    try:
        page_size = int(request.query_params.get("page_size", default_size))
    except (TypeError, ValueError):
        page_size = default_size
    page_size = max(1, min(page_size, 50))
    return page, page_size


def paginated_list_response(
    request,
    results: list,
    *,
    extra: dict | None = None,
    default_size: int = 20,
) -> Response:
    page, page_size = page_params(request, default_size)
    total = len(results)
    start = (page - 1) * page_size
    page_results = results[start : start + page_size]
    body = {
        "count": total,
        "page": page,
        "page_size": page_size,
        "has_more": start + page_size < total,
        "results": page_results,
    }
    if extra:
        body.update(extra)
    return Response(body)
