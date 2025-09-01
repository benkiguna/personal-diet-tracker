"use client";

import { useState, useEffect } from "react";
import { DailyMenu, MealItem, Food, Recipe, RecipeItem } from "@prisma/client";
import { format } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { MealPlanForm } from "@/components/meals/MealPlanForm";
import { MealPlanView } from "@/components/meals/MealPlanView";
import { SimpleMealForm } from "@/components/meals/SimpleMealForm";
import { MealPlanSkeleton } from "@/components/meals/MealPlanSkeleton";
import { MealItemInput, SimpleMealItemInput } from "@/lib/validations";

interface RecipeWithItems extends Recipe {
  recipeItems: (RecipeItem & { food: Food })[];
}

interface MealItemWithRelations extends MealItem {
  food?: Food;
  recipe?: RecipeWithItems;
  itemName: string;
  estimatedCalories?: number | null;
  notes?: string | null;
}

interface DailyMenuWithItems extends DailyMenu {
  mealItems: MealItemWithRelations[];
}

export default function DailyMealsPage() {
  const [currentDate, setCurrentDate] = useState(
    format(new Date(), "yyyy-MM-dd")
  );
  const [dailyMenu, setDailyMenu] = useState<DailyMenuWithItems | null>(null);
  const [foods, setFoods] = useState<Food[]>([]);
  const [recipes, setRecipes] = useState<RecipeWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [mealDataLoading, setMealDataLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formType, setFormType] = useState<"simple" | "detailed">("simple");

  const fetchData = async (isInitialLoad = false) => {
    try {
      if (!isInitialLoad) {
        setMealDataLoading(true);
      }

      const [dailyMenuResponse, foodsResponse, recipesResponse] =
        await Promise.all([
          fetch(`/api/daily-menus?date=${currentDate}`),
          fetch("/api/foods"),
          fetch("/api/recipes"),
        ]);

      if (dailyMenuResponse.ok) {
        const dailyMenuData = await dailyMenuResponse.json();
        setDailyMenu(dailyMenuData);
      } else {
        setDailyMenu(null);
      }

      if (foodsResponse.ok) {
        const foodsData = await foodsResponse.json();
        setFoods(foodsData);
      }

      if (recipesResponse.ok) {
        const recipesData = await recipesResponse.json();
        setRecipes(recipesData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      } else {
        setMealDataLoading(false);
      }
    }
  };

  useEffect(() => {
    console.log("currentDate changed to:", currentDate);
    fetchData(loading); // Pass true if this is the initial load
  }, [currentDate]);

  const handleAddSimpleMeal = async (mealItems: SimpleMealItemInput[]) => {
    try {
      const response = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: currentDate,
          mealItems,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to add meal");
      }

      setShowModal(false);
      fetchData(false);
    } catch (error) {
      console.error("Error adding meal:", error);
      alert(error instanceof Error ? error.message : "Failed to add meal");
    }
  };

  const handleAddMealItem = async (mealItem: MealItemInput) => {
    try {
      const existingMealItems = dailyMenu?.mealItems || [];

      const dailyMenuData = {
        date: currentDate,
        mealItems: [
          ...existingMealItems.map((item) => ({
            mealType: item.mealType,
            itemName: item.itemName,
            estimatedCalories: item.estimatedCalories,
            notes: item.notes,
            quantity: item.quantity,
            ...(item.foodId
              ? { foodId: item.foodId }
              : item.recipeId 
              ? { recipeId: item.recipeId }
              : {}),
          })),
          mealItem,
        ],
      };

      const response = await fetch("/api/daily-menus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dailyMenuData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to add meal item");
      }

      setShowModal(false);
      fetchData(false);
    } catch (error) {
      console.error("Error adding meal item:", error);
      alert(error instanceof Error ? error.message : "Failed to add meal item");
    }
  };

  const handleDeleteMealItem = async (mealItemId: string) => {
    try {
      const response = await fetch(`/api/meals?mealItemId=${mealItemId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete meal item");
      }

      // Refresh the meal data after deletion
      fetchData(false);
    } catch (error) {
      console.error("Error deleting meal item:", error);
      alert(
        error instanceof Error ? error.message : "Failed to delete meal item"
      );
    }
  };

  const openSimpleMealModal = () => {
    setFormType("simple");
    setShowModal(true);
  };

  const openDetailedMealModal = () => {
    if (foods.length === 0 && recipes.length === 0) {
      alert(
        "You need to add some foods or recipes before using detailed meal planning. Try simple meal entry instead!"
      );
      return;
    }
    setFormType("detailed");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const goToPreviousDay = () => {
    try {
      console.log("Previous day clicked, current date:", currentDate);
      const date = new Date(currentDate + "T00:00:00"); // Ensure proper date parsing
      date.setDate(date.getDate() - 1);
      const newDate = format(date, "yyyy-MM-dd");
      console.log("Setting new date to:", newDate);
      setCurrentDate(newDate);
    } catch (error) {
      console.error("Error in goToPreviousDay:", error);
    }
  };

  const goToNextDay = () => {
    try {
      console.log("Next day clicked, current date:", currentDate);
      const date = new Date(currentDate + "T00:00:00"); // Ensure proper date parsing
      console.log("Parsed date object:", date);
      date.setDate(date.getDate() + 1);
      console.log("Date after adding 1 day:", date);
      const newDate = format(date, "yyyy-MM-dd");
      console.log("Formatted new date:", newDate);
      setCurrentDate(newDate);
      console.log("State should be updated to:", newDate);
    } catch (error) {
      console.error("Error in goToNextDay:", error);
    }
  };

  const goToToday = () => {
    setCurrentDate(format(new Date(), "yyyy-MM-dd"));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-64"></div>
          </div>
          <div className="flex space-x-2">
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
          </div>
        </div>

        {/* Date Navigation Skeleton */}
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
              <div className="text-center">
                <div className="h-10 bg-gray-200 rounded w-40 animate-pulse mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-48 animate-pulse"></div>
              </div>
              <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
            </div>
            <div className="h-8 bg-gray-200 rounded w-16 animate-pulse"></div>
          </div>
        </div>

        {/* Meal Plan Skeleton */}
        <MealPlanSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daily Meals</h1>
          <p className="text-gray-600">Plan and track your daily nutrition</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={openSimpleMealModal}>Quick Add Meal</Button>
          <Button variant="secondary" onClick={openDetailedMealModal}>
            Detailed Entry
          </Button>
        </div>
      </div>

      {/* Date Navigation */}
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button size="sm" variant="secondary" onClick={goToPreviousDay}>
              ← Previous
            </Button>
            <div className="text-center">
              <Input
                type="date"
                value={currentDate}
                onChange={(e) => setCurrentDate(e.target.value)}
                className="text-center"
              />
              <p className="text-xs text-gray-500 mt-1">
                {(() => {
                  try {
                    return format(new Date(currentDate), "EEEE, MMMM do, yyyy");
                  } catch (error) {
                    console.error("Date format error:", error);
                    return currentDate;
                  }
                })()}
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={goToNextDay}>
              Next →
            </Button>
          </div>
          <Button size="sm" onClick={goToToday}>
            Today
          </Button>
        </div>
      </div>

      {/* Meal Plan */}
      <MealPlanView
        dailyMenu={dailyMenu}
        onDeleteMealItem={handleDeleteMealItem}
        loading={mealDataLoading}
      />

      {/* Getting Started Tips */}
      {!dailyMenu?.mealItems?.length && (
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Start Tracking Your Meals! 🍽️
          </h3>
          <p className="text-blue-800 mb-4">
            Click <strong>"Quick Add Meal"</strong> to start logging what you
            eat. It's that simple!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
            <div>
              <p>
                <strong>Quick Method:</strong> Just enter what you ate
              </p>
              <ul className="list-disc list-inside ml-2 space-y-1">
                <li>Add items like "Pizza slice" or "Coffee"</li>
                <li>Optionally add estimated calories</li>
                <li>No need for detailed recipes first</li>
              </ul>
            </div>
            <div>
              <p>
                <strong>Detailed Method:</strong> Precise nutrition tracking
              </p>
              <ul className="list-disc list-inside ml-2 space-y-1">
                <li>Links to foods in your database</li>
                <li>Uses your saved recipes</li>
                <li>Accurate nutritional calculations</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={
          formType === "simple" ? "Quick Add Meal" : "Add Detailed Meal Item"
        }
      >
        {formType === "simple" ? (
          <SimpleMealForm
            onAddMeal={handleAddSimpleMeal}
            onCancel={closeModal}
          />
        ) : (
          <MealPlanForm
            foods={foods}
            recipes={recipes}
            onAddMealItem={handleAddMealItem}
            onCancel={closeModal}
          />
        )}
      </Modal>
    </div>
  );
}
