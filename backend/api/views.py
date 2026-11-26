from django.db.models import Q
from rest_framework import generics, status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Branch, MenuCategory, MenuItem, Order, Review
from .pagination import StandardPagination
from .serializers import (
    BranchSerializer,
    MenuCategorySerializer,
    MenuItemSerializer,
    OrderCreateSerializer,
    OrderSerializer,
    ReservationCreateSerializer,
    ReservationSerializer,
    ReviewCreateSerializer,
    ReviewSerializer,
)


class BranchDetailView(generics.RetrieveAPIView):
    """GET /api/branch/{city}/"""

    lookup_field = "slug"
    lookup_url_kwarg = "city"
    queryset = Branch.objects.filter(is_active=True)
    serializer_class = BranchSerializer


class BranchListView(generics.ListAPIView):
    queryset = Branch.objects.filter(is_active=True).order_by("slug")
    serializer_class = BranchSerializer
    pagination_class = None


class MenuListView(APIView):
    """GET /api/menu/?branch={city}&category={cat}"""

    def get(self, request: Request) -> Response:
        branch_slug = request.query_params.get("branch", "").strip()
        category = request.query_params.get("category", "").strip()

        if not branch_slug:
            return Response({"detail": "Query param 'branch' is required."}, status=400)

        try:
            branch = Branch.objects.get(slug=branch_slug, is_active=True)
        except Branch.DoesNotExist:
            return Response({"detail": "Unknown branch."}, status=404)

        if category:
            items = MenuItem.objects.filter(
                category__branch=branch,
                category__name__iexact=category,
                is_available=True,
            ).select_related("category")
            return Response(
                {
                    "branch": branch.slug,
                    "category": category,
                    "gst_included": branch.gst_included,
                    "items": MenuItemSerializer(items, many=True).data,
                }
            )

        categories = MenuCategory.objects.filter(branch=branch).prefetch_related("items")
        return Response(
            {
                "branch": branch.slug,
                "gst_included": branch.gst_included,
                "notes": branch.menu_notes,
                "categories": MenuCategorySerializer(categories, many=True).data,
            }
        )


class SearchView(APIView):
    """GET /api/search?q={query}&branch={city}&page=1&page_size=20"""

    def get(self, request: Request) -> Response:
        from api.pagination import page_params

        q = request.query_params.get("q", "").strip()
        branch_slug = request.query_params.get("branch", "").strip()

        if len(q) < 2:
            return Response({"detail": "Query 'q' must be at least 2 characters."}, status=400)

        page, page_size = page_params(request)
        items = MenuItem.objects.filter(is_available=True).select_related("category", "category__branch")
        if branch_slug:
            items = items.filter(category__branch__slug=branch_slug, category__branch__is_active=True)

        items = items.filter(
            Q(name__icontains=q) | Q(description__icontains=q) | Q(category__name__icontains=q)
        ).order_by("name")

        total = items.count()
        start = (page - 1) * page_size
        page_items = items[start : start + page_size]

        return Response(
            {
                "q": q,
                "branch": branch_slug or None,
                "count": total,
                "page": page,
                "page_size": page_size,
                "has_more": start + page_size < total,
                "results": MenuItemSerializer(page_items, many=True, context={"request": request}).data,
            }
        )


class ReviewCreateView(generics.CreateAPIView):
    """POST /api/reviews"""

    serializer_class = ReviewCreateSerializer

    def create(self, request: Request, *args, **kwargs) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = serializer.save()
        return Response(
            ReviewSerializer(review).data,
            status=status.HTTP_201_CREATED,
        )


class ReviewListView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        qs = Review.objects.filter(is_published=True).select_related("branch")
        branch = self.request.query_params.get("branch", "").strip()
        if branch:
            qs = qs.filter(branch__slug=branch)
        return qs


class ReservationCreateView(generics.CreateAPIView):
    """POST /api/reserve"""

    serializer_class = ReservationCreateSerializer

    def create(self, request: Request, *args, **kwargs) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reservation = serializer.save()
        return Response(
            ReservationSerializer(reservation).data,
            status=status.HTTP_201_CREATED,
        )


class OrderCreateView(generics.CreateAPIView):
    """POST /api/order — server-side price validation"""

    serializer_class = OrderCreateSerializer

    def create(self, request: Request, *args, **kwargs) -> Response:
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )


class OrderDetailView(generics.RetrieveAPIView):
    queryset = Order.objects.prefetch_related("lines")
    serializer_class = OrderSerializer


class QuestSettingsView(APIView):
    """GET /api/quest-settings/ — public homepage Quest 01 config."""

    def get(self, request: Request) -> Response:
        from api.services.quest_settings import get_quest_settings, serialize_quest_settings

        return Response(serialize_quest_settings(get_quest_settings()))
