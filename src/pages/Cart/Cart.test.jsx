// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Cart from "./Cart";
import { StoreContext } from "../../components/context/StoreContext";

const renderCart = (overrides = {}) => {
  const context = {
    cartItems: { "1": 2 },
    food_list: [
      {
        _id: "1",
        name: "Greek salad",
        price: 12,
        image: "/food.png",
      },
    ],
    removeFromCart: vi.fn(),
    setItemQuantity: vi.fn(),
    getTotalCartAmount: () => 24,
    ...overrides,
  };

  render(
    <MemoryRouter>
      <StoreContext.Provider value={context}>
        <Cart />
      </StoreContext.Provider>
    </MemoryRouter>
  );

  return context;
};

describe("Cart", () => {
  it("renders cart totals and lets users update item quantity", () => {
    const context = renderCart();

    expect(screen.getByText("Greek salad")).toBeInTheDocument();
    expect(screen.getAllByText("$24")).toHaveLength(2);

    fireEvent.change(screen.getByLabelText("Quantity for Greek salad"), {
      target: { value: "3" },
    });

    expect(context.setItemQuantity).toHaveBeenCalledWith("1", "3");
  });
});
