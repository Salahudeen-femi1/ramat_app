import { ImageSourcePropType } from "react-native";

export interface Extra {
  id: string;
  name: string;
  price: number | string;
}

export interface cardType {
  id: string;
  name?: string;
  title?: string;
  description: string;
  price: number | string;
  image: ImageSourcePropType | string;
  available?: boolean;
  extras?: Extra[];
}

export interface MartCardType {
  id?: string;
  _id?: string;
  name?: string;
  title?: string;
  description: string;
  price: number | string;
  image: ImageSourcePropType | string;
  extras?: Extra[];
}

export interface CompletedorderProps {
  id?: number | string;
  _id?: string;
  orderId?: string;
  name: string;
  ordertag: string;
  date: string;
  totalAmount: string | number; 
  pickupTime: string;
  createdAt: string;
  items: {
    name: string;
    image: string;
  }[];
}

export interface Extras {
  _id: string;
  name: string;
  price: string | number;
}

export type mobile = "andriod" | "ios"

export interface FoodProps {
  id: string;
  _id?: string;
  name?: string;
  title?: string;
  description: string;
  category: string;
  price: string | number;
  isAvailable?: boolean;
  extras?: Extra[];
  image: ImageSourcePropType | string;
}

export type ResponseProps = {
  items: FoodProps[]
}

// export interface SearchProps {
//   id: number;
//   title:string;
  
// }

export type UserProps =  {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    message: string;
    role: string;
    user: string;
    gender?: string; 
}

export interface OngoingOrderProps {
  id?: string | number;
  _id?: string;
  orderId?: string;
  status?: string;
  orderStatus?: string;
  orderName?: string;
  name?: string;
  amount?: string | number;
  totalAmount?: string | number;
}

export interface martItem {
  id: string;
  name?: string;
  title?: string;
  description: string;
  price: string | number;
  category: string;
  image: ImageSourcePropType | string;
  extras?: Extra[]
}

export interface RegisterFormValues {
  phone: string;
  email: string;
  first_name: string;
  last_name: string;
  gender: string;
  marketing?: boolean;
  pin: string;
}
