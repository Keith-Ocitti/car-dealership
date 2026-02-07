"use client";

import React, { createContext, useContext, useReducer, useCallback } from "react";
import type { Car, Sale, User } from "./types";
import { MOCK_CARS, MOCK_SALES, MOCK_USERS } from "./mock-data";

type AppState = {
  cars: Car[];
  sales: Sale[];
  users: User[];
  currentUser: User | null;
};

type AppAction =
  | { type: "LOGIN"; user: User }
  | { type: "LOGOUT" }
  | { type: "ADD_CAR"; car: Car }
  | { type: "UPDATE_CAR"; id: string; car: Partial<Car> }
  | { type: "DELETE_CAR"; id: string }
  | { type: "ADD_SALE"; sale: Sale }
  | { type: "ADD_USER"; user: User }
  | { type: "UPDATE_USER"; id: string; user: Partial<User> }
  | { type: "DELETE_USER"; id: string };

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "LOGIN":
      return { ...state, currentUser: action.user };
    case "LOGOUT":
      return { ...state, currentUser: null };
    case "ADD_CAR":
      return { ...state, cars: [...state.cars, action.car] };
    case "UPDATE_CAR":
      return {
        ...state,
        cars: state.cars.map((c) =>
          c.id === action.id ? { ...c, ...action.car } : c
        ),
      };
    case "DELETE_CAR":
      return {
        ...state,
        cars: state.cars.filter((c) => c.id !== action.id),
      };
    case "ADD_SALE":
      return {
        ...state,
        sales: [...state.sales, action.sale],
        cars: state.cars.map((c) =>
          c.id === action.sale.carId
            ? { ...c, status: "sold" as const }
            : c
        ),
      };
    case "ADD_USER":
      return { ...state, users: [...state.users, action.user] };
    case "UPDATE_USER":
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.id ? { ...u, ...action.user } : u
        ),
      };
    case "DELETE_USER":
      return {
        ...state,
        users: state.users.filter((u) => u.id !== action.id),
      };
    default:
      return state;
  }
}

const initialState: AppState = {
  cars: MOCK_CARS,
  sales: MOCK_SALES,
  users: MOCK_USERS,
  currentUser: null,
};

const AppContext = createContext<{
  state: AppState;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  addCar: (car: Omit<Car, "id" | "createdAt">) => void;
  updateCar: (id: string, car: Partial<Car>) => void;
  deleteCar: (id: string) => void;
  addSale: (sale: Omit<Sale, "id">) => void;
  addUser: (user: Omit<User, "id" | "createdAt">) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;
  getCarById: (id: string) => Car | undefined;
} | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const login = useCallback((email: string, _password: string) => {
    const user = state.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.active
    );
    if (user) {
      dispatch({ type: "LOGIN", user });
      return true;
    }
    return false;
  }, [state.users]);

  const logout = useCallback(() => dispatch({ type: "LOGOUT" }), []);

  const addCar = useCallback((car: Omit<Car, "id" | "createdAt">) => {
    const newCar: Car = {
      ...car,
      id: `c${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
    };
    dispatch({ type: "ADD_CAR", car: newCar });
  }, []);

  const updateCar = useCallback((id: string, car: Partial<Car>) => {
    dispatch({ type: "UPDATE_CAR", id, car });
  }, []);

  const deleteCar = useCallback((id: string) => {
    dispatch({ type: "DELETE_CAR", id });
  }, []);

  const addSale = useCallback((sale: Omit<Sale, "id">) => {
    dispatch({
      type: "ADD_SALE",
      sale: { ...sale, id: `s${Date.now()}` },
    });
  }, []);

  const addUser = useCallback((user: Omit<User, "id" | "createdAt">) => {
    const newUser: User = {
      ...user,
      id: `u${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
    };
    dispatch({ type: "ADD_USER", user: newUser });
  }, []);

  const updateUser = useCallback((id: string, user: Partial<User>) => {
    dispatch({ type: "UPDATE_USER", id, user });
  }, []);

  const deleteUser = useCallback((id: string) => {
    dispatch({ type: "DELETE_USER", id });
  }, []);

  const getCarById = useCallback(
    (id: string) => state.cars.find((c) => c.id === id),
    [state.cars]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        login,
        logout,
        addCar,
        updateCar,
        deleteCar,
        addSale,
        addUser,
        updateUser,
        deleteUser,
        getCarById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
