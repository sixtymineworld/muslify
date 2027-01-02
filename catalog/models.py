from django.db import models


class Category(models.Model):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=120)

    class Meta:
        verbose_name = 'Категорія'
        verbose_name_plural = 'Категорії'
        ordering = ['name']

    def __str__(self) -> str:
        return self.name


class Subcategory(models.Model):
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='subcategories')
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=120)

    class Meta:
        verbose_name = 'Підкатегорія'
        verbose_name_plural = 'Підкатегорії'
        ordering = ['name']

    def __str__(self) -> str:
        return f'{self.category.name} — {self.name}'


class Brand(models.Model):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=120)

    class Meta:
        verbose_name = 'Бренд'
        verbose_name_plural = 'Бренди'
        ordering = ['name']

    def __str__(self) -> str:
        return self.name


class Store(models.Model):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=150)
    city = models.CharField(max_length=150, blank=True)
    shipping = models.CharField(max_length=200, blank=True)
    warranty = models.CharField(max_length=200, blank=True)
    url = models.URLField(blank=True)

    class Meta:
        verbose_name = 'Магазин'
        verbose_name_plural = 'Магазини'
        ordering = ['name']

    def __str__(self) -> str:
        return self.name


class Instrument(models.Model):
    slug = models.SlugField(unique=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='instruments')
    subcategory = models.ForeignKey(Subcategory, on_delete=models.PROTECT, related_name='instruments')
    brand = models.ForeignKey(Brand, on_delete=models.PROTECT, related_name='instruments')
    name = models.CharField(max_length=200)
    sku = models.CharField(max_length=80, blank=True)
    price = models.PositiveIntegerField(help_text='Мінімальна ціна в ₴')
    old_price = models.PositiveIntegerField(default=0, help_text='Стара ціна в ₴ (0 якщо без знижки)')
    discount_pct = models.PositiveSmallIntegerField(default=0)
    shops_count = models.PositiveSmallIntegerField(default=0)
    tag = models.CharField(max_length=60, blank=True)
    tag_light = models.BooleanField(default=False)
    popular_rank = models.PositiveSmallIntegerField(default=99)
    image_path = models.CharField(max_length=255)
    image_alt = models.CharField(max_length=255, blank=True)
    note = models.TextField(blank=True)
    specs = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Інструмент'
        verbose_name_plural = 'Інструменти'
        ordering = ['popular_rank', 'name']

    def __str__(self) -> str:
        return f'{self.brand.name} {self.name}'


class Offer(models.Model):
    instrument = models.ForeignKey(Instrument, on_delete=models.CASCADE, related_name='offers')
    store = models.ForeignKey(Store, on_delete=models.CASCADE, related_name='offers')
    price = models.PositiveIntegerField()
    in_stock = models.BooleanField(default=True)
    offer_url = models.URLField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Пропозиція'
        verbose_name_plural = 'Пропозиції'
        ordering = ['price']
        unique_together = ('instrument', 'store')

    def __str__(self) -> str:
        return f'{self.instrument} @ {self.store.name} ({self.price} ₴)'


class PricePoint(models.Model):
    instrument = models.ForeignKey(Instrument, on_delete=models.CASCADE, related_name='price_points')
    month_index = models.PositiveSmallIntegerField()
    month_label = models.CharField(max_length=20)
    price = models.PositiveIntegerField()

    class Meta:
        verbose_name = 'Точка історії ціни'
        verbose_name_plural = 'Історія цін'
        ordering = ['month_index']
        unique_together = ('instrument', 'month_index')

    def __str__(self) -> str:
        return f'{self.instrument} — {self.month_label}: {self.price} ₴'


class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Підписник'
        verbose_name_plural = 'Підписники'
        ordering = ['-created_at']

    def __str__(self) -> str:
        return self.email
