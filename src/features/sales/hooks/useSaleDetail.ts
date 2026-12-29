import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSalesStore } from '@/store/useSalesStore';
import { salesService } from '@/features/sales/services/sales.service';
import { Sale } from '@/features/sales/types/sale.types';
import { RoutesView } from '@/navigation/routes';

export const useSaleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getSaleById } = useSalesStore();

  const cachedSale = id ? getSaleById(id) : undefined;
  const [fetchedSale, setFetchedSale] = useState<Sale | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!cachedSale && Boolean(id));

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    if (!cachedSale) {
      setIsLoading(true);
    }

    salesService
      .fetchSaleById(id)
      .then((data) => {
        if (isMounted) {
          setFetchedSale(data);
        }
      })
      .catch(() => {
        if (isMounted) {
          setFetchedSale(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const sale = fetchedSale ?? cachedSale;

  const handlePrint = () => {
    window.print();
  };

  const handleBackToSales = () => {
    navigate(RoutesView.SALES);
  };

  return {
    id,
    sale,
    isLoading,
    actions: {
      handlePrint,
      handleBackToSales,
    },
  };
};
