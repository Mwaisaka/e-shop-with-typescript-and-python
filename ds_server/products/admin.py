from django.contrib import admin
from .models import Product, HomepageSection, HomepageSectionProduct

# Register your models here.
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name","category","price", "stock",]
    search_fields = ("name",)
    
class HomepageSectionProductInline(admin.TabularInline):
    model = HomepageSectionProduct
    extra = 1
    autocomplete_fields = ["product"]
    ordering = ["position"]

@admin.register(HomepageSection)
class HomepageSectionAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "section_type",
        "is_active",
        "display_order",
        "max_products",
    )

    list_filter = (
        "section_type",
        "is_active",
    )

    search_fields = (
        "title",
        "subtitle",
    )

    list_editable = (
        "is_active",
        "display_order",
        "max_products",
    )

    inlines = [HomepageSectionProductInline]


@admin.register(HomepageSectionProduct)
class HomepageSectionProductAdmin(admin.ModelAdmin):
    list_display = (
        "section",
        "product",
        "position",
    )

    list_filter = ("section",)

    search_fields = (
        "product__name",
        "section__title",
    )
