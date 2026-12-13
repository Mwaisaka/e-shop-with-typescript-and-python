from rest_framework import serializers
from .models import Product, HomepageSection, HomepageSectionProduct
from categories.models import Category


class ProductSerializer(serializers.ModelSerializer):
    category = serializers.StringRelatedField(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", write_only=True
    )
    image = serializers.SerializerMethodField()
    formatted_price = serializers.SerializerMethodField(read_only=True)

    discounted_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    discount_amount = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )

    is_discount_active = serializers.BooleanField(read_only=True)

    formatted_discounted_price = serializers.SerializerMethodField()

    avg_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "category",
            "category_id",
            "name",
            "description",
            "price",
            "formatted_price",
            "discount_percentage",
            "discount_start_date",
            "discount_end_date",
            "discounted_price",
            "formatted_discounted_price",
            "discount_amount",
            "is_discount_active",
            "stock",
            "image",
            "avg_rating",
            "review_count",
        ]

    def validate(self, data):
        category = data.get(
            "category", self.instance.category if self.instance else None
        )
        name = data.get("name", self.instance.name if self.instance else None)

        if category and name:
            duplicate = Product.objects.filter(category=category, name__iexact=name)

            if self.instance:
                duplicate = duplicate.exclude(pk=self.instance.pk)

            if duplicate.exists():
                raise serializers.ValidationError(
                    {"name": "Product with this name already exists in this category."}
                )
        # Validate discount dates
        start_date = data.get(
            "discount_start_date",
            self.instance.discount_start_date if self.instance else None,
        )

        end_date = data.get(
            "discount_end_date",
            self.instance.discount_end_date if self.instance else None,
        )

        if start_date and end_date and end_date <= start_date:
            raise serializers.ValidationError(
                {"discount_end_date": "Discount end date must be after the start date."}
            )

        return data

    def get_formatted_price(self, obj):
        return f"{obj.price:,.2f}"

    def get_formatted_discounted_price(self, obj):
        return f"{obj.discounted_price:,.2f}"

    def get_avg_rating(self, obj):
        return round(obj.average_rating(), 1)

    def get_review_count(self, obj):
        return obj.review_count()

    def get_image(self, obj):
        if obj.image:
            return obj.image.build_url(quality="auto", fetch_format="auto")
        return None


class HomepageSectionProductSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = HomepageSectionProduct

        fields = [
            "id",
            "position",
            "product",
        ]


class HomepageSectionSerializer(serializers.ModelSerializer):

    products = serializers.SerializerMethodField()

    class Meta:
        model = HomepageSection

        fields = [
            "id",
            "section_type",
            "title",
            "subtitle",
            "is_active",
            "display_order",
            "max_products",
            "products",
        ]

    def get_products(self, obj):

        # Retrieve products in admin-defined order
        section_products = obj.product_items.all()[: obj.max_products]

        products = [item.product for item in section_products]

        return ProductSerializer(
            products,
            many=True,
            context=self.context,
        ).data
