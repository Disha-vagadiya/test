import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

interface ProductState {
  products: Product[];
  total: number;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  categories: string[];
  singleProduct: Product | null;
}

const initialState: ProductState = {
  products: [],
  total: 0,
  status: 'idle',
  error: null,
  categories: [],
  singleProduct: null,
};

interface FetchProductsArgs {
  limit?: number;
  skip?: number;
  select?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  searchQuery?: string;
  category?: string;
}

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (args: FetchProductsArgs = {}) => {
    const { limit = 30, skip = 0, select, sortBy, order, searchQuery, category } = args;
    
    let url = '/products';
    if (searchQuery) url += `/search?q=${searchQuery}&`;
    else if (category) url += `/category/${category}?`;
    else url += '?';

    url += `limit=${limit}&skip=${skip}`;
    if (select) url += `&select=${select}`;
    if (sortBy && order) url += `&sortBy=${sortBy}&order=${order}`;

    const response = await api.get(url);
    return response.data;
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (id: number) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async () => {
    // There are two categories endpoints in dummyjson docs, we use the simple list one for ease of dropdowns
    const response = await api.get(`/products/category-list`);
    return response.data;
  }
);

export const addProduct = createAsyncThunk(
  'products/addProduct',
  async (newProduct: Partial<Product>) => {
    const response = await api.post(`/products/add`, newProduct, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, ...updatedData }: Partial<Product> & { id: number }) => {
    const response = await api.put(`/products/${id}`, updatedData, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id: number) => {
    const response = await api.delete(`/products/${id}`);
    return response.data; // contains id, title, isDeleted, deletedOn
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductError(state) {
      state.error = null;
    }
  },
  extraReducers(builder) {
    builder
      // Fetch
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.products = action.payload.products;
        state.total = action.payload.total;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Failed to fetch products';
      })
      // Fetch By Id
      .addCase(fetchProductById.pending, (state) => {
         state.status = 'loading';
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
         state.status = 'succeeded';
         state.singleProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
         state.status = 'failed';
         state.error = action.error.message || 'Failed to fetch product';
      })
      // Fetch Categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      // Add
      .addCase(addProduct.fulfilled, (state, action: PayloadAction<Product>) => {
        // dummyjson add doesn't actually add to the server list, so we manually prepend it
        state.products.unshift(action.payload);
        state.total += 1;
      })
      // Update
      .addCase(updateProduct.fulfilled, (state, action: PayloadAction<Product>) => {
        const index = state.products.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      // Delete
      .addCase(deleteProduct.fulfilled, (state, action: PayloadAction<{ id: number; isDeleted: boolean }>) => {
        if (action.payload.isDeleted) {
          state.products = state.products.filter((p) => p.id !== action.payload.id);
          state.total -= 1;
        }
      });
  },
});

export const { clearProductError } = productSlice.actions;
export default productSlice.reducer;
