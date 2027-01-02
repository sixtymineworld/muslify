from django.contrib import admin

from .models import (
    Brand,
    Category,
    Instrument,
    NewsletterSubscriber,
    Offer,
    PricePoint,
    Store,
    Subcategory,
)


class OfferInline(admin.TabularInline):
    model = Offer
    extra = 1
    fields = ('store', 'price', 'in_stock', 'offer_url')


class PricePointInline(admin.TabularInline):
    model = PricePoint
    extra = 0
    fields = ('month_index', 'month_label', 'price')


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Subcategory)
class SubcategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'slug')
    list_filter = ('category',)
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    search_fields = ('name',)
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Store)
class StoreAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'slug')
    search_fields = ('name', 'city')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Instrument)
class InstrumentAdmin(admin.ModelAdmin):
    list_display = ('brand', 'name', 'category', 'subcategory', 'price', 'shops_count', 'popular_rank')
    list_filter = ('category', 'subcategory', 'brand', 'tag')
    search_fields = ('name', 'sku', 'brand__name')
    prepopulated_fields = {'slug': ('name',)}
    inlines = (OfferInline, PricePointInline)


@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):
    list_display = ('instrument', 'store', 'price', 'in_stock', 'updated_at')
    list_filter = ('in_stock', 'store')
    search_fields = ('instrument__name', 'store__name')


@admin.register(PricePoint)
class PricePointAdmin(admin.ModelAdmin):
    list_display = ('instrument', 'month_index', 'month_label', 'price')
    list_filter = ('month_label',)
    search_fields = ('instrument__name',)


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ('email', 'created_at')
    search_fields = ('email',)
    readonly_fields = ('created_at',)
