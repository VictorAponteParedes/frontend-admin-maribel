import { useState, useEffect } from 'react';
import { useWebCatalogStore } from '../../store/useWebCatalogStore';
import { WebCombo, ComboItemSelection } from '../../types/webCatalog.types';
import { filesService } from '@/services/files.service';
import { formatGuarani, parseGuarani } from '@/utils/formatters';
import { toast } from '@/store/useToastStore';
import { useTranslation } from '@/locale';

const MAX_COMBO_IMAGES = 10;

const getProductPrimaryImage = (prod?: {
  images?: string[];
  imageUrl?: string;
}): string => {
  if (!prod) return '';
  const firstFromList = Array.isArray(prod.images)
    ? prod.images.find((url) => Boolean(url?.trim()))
    : '';
  return (firstFromList || prod.imageUrl || '').trim();
};

export const useEditComboForm = (
  combo: WebCombo | null,
  onClose: () => void
) => {
  const { t } = useTranslation('webCatalog');
  const products = useWebCatalogStore((state) => state.products);
  const fetchProducts = useWebCatalogStore((state) => state.fetchProducts);
  const updateCombo = useWebCatalogStore((state) => state.updateCombo);

  const [title, setTitle] = useState('');
  const [kicker, setKicker] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageId, setImageId] = useState<string | undefined>(undefined);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedItems, setSelectedItems] = useState<ComboItemSelection[]>([]);
  const [promoPrice, setPromoPrice] = useState<string>('');
  const [isActive, setIsActive] = useState(true);
  const [searchProduct, setSearchProduct] = useState('');

  // Asegurar que los productos estén cargados
  useEffect(() => {
    if (products.length === 0) {
      fetchProducts();
    }
  }, [products.length, fetchProducts]);

  // Cargar datos del combo a editar
  useEffect(() => {
    if (combo) {
      setTitle(combo.title || '');
      setKicker(combo.kicker || '');
      setDescription(combo.description || '');
      setTags(Array.isArray(combo.tags) ? [...combo.tags] : []);
      setImageUrl(combo.imageUrl || '');
      const comboImages =
        Array.isArray(combo.images) && combo.images.length > 0
          ? combo.images
          : combo.imageUrl
          ? [combo.imageUrl]
          : [];
      setImages(comboImages);
      setImageId(undefined);
      setSelectedItems(combo.items ? [...combo.items] : []);
      setPromoPrice(combo.price ? formatGuarani(combo.price) : '');
      setIsActive(Boolean(combo.isActive));
      setSearchProduct('');
    }
  }, [combo]);

  // Cálculo de suma normal en base a los items seleccionados
  const normalSum = selectedItems.reduce(
    (sum, item) => sum + item.originalPrice * item.quantity,
    0
  );

  const numericPromoPrice = parseGuarani(promoPrice);
  const calculatedSavings =
    numericPromoPrice > 0 ? Math.max(0, normalSum - numericPromoPrice) : 0;
  const discountPercent =
    normalSum > 0 && calculatedSavings > 0 && numericPromoPrice > 0
      ? Math.round((calculatedSavings / normalSum) * 100)
      : 0;

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const numeric = parseGuarani(raw);
    if (numeric === 0 && raw.replace(/\D/g, '') === '') {
      setPromoPrice('');
    } else {
      setPromoPrice(formatGuarani(numeric));
    }
  };

  const handleAddItem = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    const existing = selectedItems.find((i) => i.productId === productId);
    if (existing) {
      setSelectedItems(
        selectedItems.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          productId: prod.id,
          productName: prod.name,
          brand: prod.brand,
          originalPrice: prod.webPrice || prod.sellingPrice,
          quantity: 1,
        },
      ]);

      const prodImage = getProductPrimaryImage(prod);
      if (prodImage) {
        setImages((prev) => {
          if (prev.length >= MAX_COMBO_IMAGES || prev.includes(prodImage)) {
            return prev;
          }
          const next = [...prev, prodImage];
          setImageUrl(next[0] || '');
          return next;
        });
      }
    }
  };

  const handleDecreaseQuantity = (productId: string) => {
    const existing = selectedItems.find((i) => i.productId === productId);
    if (!existing) return;
    if (existing.quantity > 1) {
      setSelectedItems(
        selectedItems.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i
        )
      );
    } else {
      handleRemoveItem(productId);
    }
  };

  const handleRemoveItem = (productId: string) => {
    const remainingItems = selectedItems.filter((i) => i.productId !== productId);
    setSelectedItems(remainingItems);

    const removedProd = products.find((p) => p.id === productId);
    const removedImage = getProductPrimaryImage(removedProd);
    if (!removedImage) return;

    const stillUsedByAnotherItem = remainingItems.some((item) => {
      const otherProd = products.find((p) => p.id === item.productId);
      return getProductPrimaryImage(otherProd) === removedImage;
    });

    if (!stillUsedByAnotherItem) {
      setImages((prev) => {
        if (!prev.includes(removedImage)) return prev;
        const next = prev.filter((img) => img !== removedImage);
        setImageUrl(next[0] || '');
        return next;
      });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localUrl = URL.createObjectURL(file);
    setImageUrl(localUrl);

    try {
      setIsUploadingImage(true);
      const uploaded = await filesService.uploadFile(
        file,
        `Combo: ${title || 'Set Promocional'}`
      );
      setImageId(uploaded.id);
      setImageUrl(uploaded.url);
      toast.success(
        t('toasts.imageUploadedTitle'),
        t('toasts.comboPhotoUploadedMessage')
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t('toasts.imageUploadErrorFallback');
      toast.error(t('toasts.imageUploadErrorTitle'), message);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleImagesChange = (newImages: string[]) => {
    setImages(newImages);
    setImageUrl(newImages[0] || '');
  };

  const handleAddTag = (rawTag: string) => {
    const clean = rawTag.trim();
    if (!clean) return;
    setTags((prev) =>
      prev.some((t) => t.toLowerCase() === clean.toLowerCase())
        ? prev
        : [...prev, clean]
    );
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!combo) return;

    if (!title.trim() || selectedItems.length === 0 || numericPromoPrice <= 0 || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const effectiveImages =
        images.length > 0 ? images : imageUrl.trim() ? [imageUrl.trim()] : [];

      const updated = await updateCombo(combo.id, {
        title: title.trim(),
        kicker: kicker.trim(),
        description: description.trim(),
        price: numericPromoPrice,
        imageId,
        imageUrl: effectiveImages[0] || undefined,
        images: effectiveImages,
        tags,
        items: selectedItems,
        isActive,
      });

      if (updated) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredStock = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchProduct.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchProduct.toLowerCase())
  );

  return {
    state: {
      title,
      kicker,
      description,
      tags,
      imageUrl,
      images,
      imageId,
      isUploadingImage,
      isSubmitting,
      selectedItems,
      promoPrice,
      isActive,
      searchProduct,
      normalSum,
      numericPromoPrice,
      calculatedSavings,
      discountPercent,
      filteredStock,
    },
    actions: {
      setTitle,
      setKicker,
      setDescription,
      handleAddTag,
      handleRemoveTag,
      setImageUrl,
      setImages: handleImagesChange,
      setIsActive,
      setSearchProduct,
      handlePriceChange,
      handleAddItem,
      handleDecreaseQuantity,
      handleRemoveItem,
      handleImageUpload,
      handleSubmit,
    },
  };
};
