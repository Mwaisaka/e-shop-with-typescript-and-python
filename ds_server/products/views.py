from .models import Product, HomepageSection
from categories.models import Category
from .serializers import ProductSerializer, HomepageSectionSerializer
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q, Avg, Count
from rest_framework.permissions import AllowAny
from .pagination import ProductPagination
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import parser_classes


# View product list or create a product
@api_view(["GET", "POST"])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser])
def product_list_create(request):
    if request.method == "GET":
        q = request.GET.get("q", "")
        category = request.GET.get("category")
        min_price = request.GET.get("min_price")
        max_price = request.GET.get("max_price")
        rating = request.GET.get("rating")

        # products = Product.objects.select_related("category").all()

        products = (
            Product.objects.select_related("category")
            .annotate(avg_rating=Avg("reviews__rating"))
            .order_by("-id")
        )

        # Search product by name or category
        if q:
            products = products.filter(
                Q(name__icontains=q) | Q(category__name__icontains=q)
            )

        # Filter category slug
        if category:
            products = products.filter(category__name__iexact=category)

        # Filter by price
        if min_price:
            products = products.filter(price__gte=min_price)

        if max_price:
            products = products.filter(price__lte=max_price)

        # Filter by rating
        if rating:
            products = products.filter(avg_rating__gte=rating)

        paginator = ProductPagination()
        paginated_products = paginator.paginate_queryset(products, request)

        serializer = ProductSerializer(
            paginated_products, many=True, context={"request": request}
        )
        return paginator.get_paginated_response(serializer.data)

    # Only staff members can create products.
    if not request.user.is_authenticated or not request.user.is_staff:
        return Response(
            {"detail": "You do not have permission to add products."}, status=403
        )

    serializer = ProductSerializer(data=request.data, context={"request": request})

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)

    return Response(serializer.errors, status=400)


# Retrieve, Update & Delete a Single Product
@api_view(["GET", "PUT", "PATCH", "DELETE"])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser])
def product_detail(request, product_id):
    try:
        # product = Product.objects.get(id=product_id)
        product = (
            Product.objects.select_related("category")
            .annotate(avg_rating=Avg("reviews__rating"))
            .get(id=product_id)
        )
    except Product.DoesNotExist:
        return Response({"error": "Product not found"}, status=404)
    if request.method == "GET":
        serializer = ProductSerializer(product, context={"request": request})
        return Response(serializer.data)

    # Only staff members can update or delete products.
    if not request.user.is_authenticated or not request.user.is_staff:
        return Response(
            {"detail": "You do not have permission to manage products."},
            status=403,
        )

    if request.method in ["PUT", "PATCH"]:

        serializer = ProductSerializer(
            product,
            data=request.data,
            partial=request.method == "PATCH",
            context={"request": request},
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    if request.method == "DELETE":

        product.delete()
        return Response({"message": "Product deleted successfully."}, status=200)


@api_view(["GET"])
def related_products(request, product_id):
    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({"detail": "Product not found."}, status=404)

    related = (
        Product.objects.filter(category=product.category)
        .exclude(id=product.id)
        .order_by("?")[:8]
    )

    serializer = ProductSerializer(related, many=True)
    return Response(serializer.data)


@api_view(["GET"])
def grouped_products(request):
    data = []

    catagories = Category.objects.all()

    for category in catagories:
        products = Product.objects.filter(category=category)[:8]

        serializer = ProductSerializer(
            products, many=True, context={"request": request}
        )

        data.append(
            {
                "id": category.id,
                "name": category.name,
                "slug": category.slug,
                "products": serializer.data,
            }
        )
    return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def homepage_sections(request):
    sections = (
        HomepageSection.objects.filter(is_active=True)
        .prefetch_related("product_items__product__category")
        .order_by("display_order", "id")
    )

    serializer = HomepageSectionSerializer(
        sections,
        many=True,
        context={"request": request},
    )

    return Response(
        {
            "count": len(serializer.data),
            "results": serializer.data,
        }
    )
