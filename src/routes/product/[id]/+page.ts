import { error } from '@sveltejs/kit';
import { findProduct } from '#lib/catalog';
import type { PageLoad } from './$types';
export const load: PageLoad = ({ params }) => {
	const product = findProduct(params.id);
	if (!product) error(404, 'Product not found');
	return { product };
};
