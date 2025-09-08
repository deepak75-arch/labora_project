import ProductListingPage from '@/components/product/ProductListingPage';

interface ProductPageProps {
  params: {
    id: string;
  };
}

export default function ProductPage({ params }: ProductPageProps) {
  return <ProductListingPage productId={params.id} />;
}

export async function generateMetadata({ params }: ProductPageProps) {
  return {
    title: `Rent Product ${params.id} | Labora`,
    description: 'Rent items safely with full insurance coverage and transparent pricing.',
  };
}
