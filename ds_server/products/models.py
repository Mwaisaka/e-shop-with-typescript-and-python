from django.db import models
from categories.models import Category
from django.db.models import Avg
from cloudinary.models import CloudinaryField
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator, MaxValueValidator
from decimal import Decimal
from django.utils import timezone

class Product(models.Model):
    category = models.ForeignKey(
        Category, on_delete=models.CASCADE, related_name="products"
    )
    name = models.CharField(max_length=200)
    description = models.TextField()

    # Original product price
    price = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))]
    )
    # Discount percentage (0 - 100)
    discount_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[
            MinValueValidator(Decimal("0.00")),
            MaxValueValidator(Decimal("100.00")),
        ],
    )

    # Optional discount schedule
    discount_start_date = models.DateTimeField(blank=True, null=True)

    discount_end_date = models.DateTimeField(blank=True, null=True)

    stock = models.PositiveIntegerField()
    # image = models.ImageField(upload_to="uploads/products/", blank=True, null=True)
    image = CloudinaryField("image", folder="products/", blank=True, null=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["category", "name"], name="unique_product_name_per_category"
            )
        ]

    def clean(self):
        super().clean()

        if self.discount_start_date and self.discount_end_date:
            if self.discount_end_date <= self.discount_start_date:
                raise ValidationError({
                    "discount_end_date":
                    "Discount end date must be after the start date."
                })
    
    def save(self, *args, **kwargs):
        if self.stock < 0:
            raise ValueError("Stock cannot be negative")
        super().save(*args, **kwargs)
    
    @property
    def is_discount_active(self):
        now = timezone.now()

        if self.discount_percentage <= 0:
            return False

        if self.discount_start_date and now < self.discount_start_date:
            return False

        if self.discount_end_date and now >= self.discount_end_date:
            return False

        return True

    @property
    def discounted_price(self):
        if not self.is_discount_active:
            return self.price

        discount = (
            self.price * self.discount_percentage
        ) / Decimal("100")

        return (self.price - discount).quantize(
            Decimal("0.01")
        )

    @property
    def discount_amount(self):
        return self.price - self.discounted_price

    def average_rating(self):
        return self.reviews.aggregate(avg=Avg("rating"))["avg"] or 0

    def review_count(self):
        return self.reviews.count()

    def __str__(self):
        return self.name
