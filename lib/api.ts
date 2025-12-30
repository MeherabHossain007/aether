import { Product } from '../types';
import { PRODUCTS as MOCK_DATA } from '../constants';

/**
 * GRAPHQL QUERY REFERENCE (Shopify Storefront API / Contentful)
 * 
 * const GET_PRODUCTS_QUERY = `
 *   query GetProducts {
 *     products(first: 20) {
 *       edges {
 *         node {
 *           id
 *           title
 *           priceRange { minVariantPrice { amount currencyCode } }
 *           editorialMetafield: metafield(namespace: "custom", key: "editorial_data") { value }
 *           atelierMetafield: metafield(namespace: "custom", key: "atelier_data") { value }
 *           images(first: 2) {
 *             edges { node { url altText } }
 *           }
 *         }
 *       }
 *     }
 *   }
 * `;
 */

// Simulating a network delay to mimic real CMS fetching
export const fetchProducts = async (): Promise<Product[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(MOCK_DATA);
    }, 800); // 800ms artificial delay
  });
};