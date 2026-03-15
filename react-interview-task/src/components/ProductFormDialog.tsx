import React, { useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  Box,
} from '@mui/material';
import { Product } from '../features/products/productSlice';

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (product: Partial<Product>) => void;
  initialData?: Product | null;
}

export const ProductFormDialog: React.FC<ProductFormDialogProps> = ({
  open,
  onClose,
  onSubmit,
  initialData,
}) => {
  const [formData, setFormData] = React.useState<Omit<Partial<Product>, 'price'> & { price: number | string }>({
    title: '',
    description: '',
    price: '',
    category: '',
    brand: '',
    thumbnail: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        title: '',
        description: '',
        price: '',
        category: '',
        brand: '',
        thumbnail: '',
      });
    }
  }, [initialData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      let parsedValue: string | number = value;

      if (name === 'price') {
        if (value === '') {
          parsedValue = '';
        } else {

          let stringValue = value.replace(/^0+/, '');
          if (stringValue === '' || stringValue.startsWith('.')) {
            stringValue = '0' + stringValue;
          }
          parsedValue = Number(stringValue);
        }
      }

      return {
        ...prev,
        [name]: parsedValue,
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const finalData = { ...formData, price: Number(formData.price) || 0 };
    if (!finalData.thumbnail) {
      const text = encodeURIComponent(finalData.title || 'Product');
      finalData.thumbnail = `https://dummyjson.com/image/150x150/008080/ffffff?text=${text}`;
    }

    onSubmit(finalData as Partial<Product>);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {initialData ? 'Edit Product' : 'Add New Product'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              name="title"
              label="Title"
              fullWidth
              required
              value={formData.title}
              onChange={handleChange}
            />
            <TextField
              name="description"
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={formData.description}
              onChange={handleChange}
            />
            <Box display="flex" gap={2}>
              <TextField
                name="price"
                label="Price"
                type="number"
                fullWidth
                required
                value={formData.price}
                onChange={handleChange}
              />
              <TextField
                name="category"
                label="Category"
                fullWidth
                value={formData.category}
                onChange={handleChange}
              />
            </Box>
            <TextField
              name="brand"
              label="Brand"
              fullWidth
              value={formData.brand}
              onChange={handleChange}
            />
            <TextField
              name="thumbnail"
              label="Thumbnail URL"
              fullWidth
              value={formData.thumbnail}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="primary">
            {initialData ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
