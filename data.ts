
import { Restaurant } from './types';

export const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: 'res-1',
    name: 'The Burger Club',
    cuisine: ['Burgers', 'Fast Food', 'Beverages'],
    rating: 4.5,
    deliveryTime: '25-30 mins',
    costForTwo: 500,
    distance: '2.5 km',
    image: 'https://picsum.photos/seed/burger/400/300',
    menu: [
      { id: 'm1', name: 'Classic Veg Burger', price: 120, description: 'Crispy veg patty with fresh veggies', isVeg: true, rating: 4.2, category: 'Main', image: 'https://picsum.photos/seed/v1/100/100' },
      { id: 'm2', name: 'Zesty Chicken Burger', price: 180, description: 'Juicy chicken breast with spicy mayo', isVeg: false, rating: 4.6, category: 'Main', image: 'https://picsum.photos/seed/c1/100/100' },
      { id: 'm3', name: 'Cheese Loaded Fries', price: 150, description: 'Golden fries smothered in cheese sauce', isVeg: true, rating: 4.8, category: 'Sides', image: 'https://picsum.photos/seed/f1/100/100' }
    ]
  },
  {
    id: 'res-2',
    name: 'Spicy Tadka',
    cuisine: ['North Indian', 'Thalis', 'Biryani'],
    rating: 4.2,
    deliveryTime: '35-40 mins',
    costForTwo: 800,
    distance: '4.2 km',
    image: 'https://picsum.photos/seed/indian/400/300',
    menu: [
      { id: 'm4', name: 'Paneer Butter Masala', price: 280, description: 'Cottage cheese in rich tomato gravy', isVeg: true, rating: 4.4, category: 'Curries', image: 'https://picsum.photos/seed/p1/100/100' },
      { id: 'm5', name: 'Chicken Dum Biryani', price: 350, description: 'Aromatic basmati rice with tender chicken', isVeg: false, rating: 4.7, category: 'Main', image: 'https://picsum.photos/seed/b1/100/100' },
      { id: 'm6', name: 'Butter Naan', price: 40, description: 'Soft fluffy clay oven bread', isVeg: true, rating: 4.5, category: 'Bread', image: 'https://picsum.photos/seed/n1/100/100' }
    ]
  },
  {
    id: 'res-3',
    name: 'Pasta Piatti',
    cuisine: ['Italian', 'Pasta', 'Salads'],
    rating: 4.7,
    deliveryTime: '20-25 mins',
    costForTwo: 1200,
    distance: '1.8 km',
    image: 'https://picsum.photos/seed/pasta/400/300',
    menu: [
      { id: 'm7', name: 'Penne Arrabbiata', price: 320, description: 'Spicy tomato sauce with garlic and basil', isVeg: true, rating: 4.3, category: 'Pasta', image: 'https://picsum.photos/seed/p2/100/100' },
      { id: 'm8', name: 'Spaghetti Carbonara', price: 450, description: 'Creamy sauce with bacon and parmesan', isVeg: false, rating: 4.8, category: 'Pasta', image: 'https://picsum.photos/seed/p3/100/100' }
    ]
  }
];
