import React, { useState } from "react";
import { generateRecipes } from "../services/geminiService";
import { Card, Button, Input, Label, Badge, SelectNative, Checkbox, Slider, Textarea, Modal } from "./ui/UiComponents";
import { Brain, ArrowRight, ArrowLeft, CheckCircle, Sparkles, ChefHat, Plus, X, Utensils, BookOpen, Search } from "lucide-react";

const DIETARY_PREFERENCES = [
  "Vegetarian", "Vegan", "Keto", "Paleo", "Gluten-Free",
  "Dairy-Free", "Low-Carb", "High-Protein", "Halal", "Kosher"
];

interface AIMealsWizardProps {
  onClose: () => void;
  onSaveMeals: (meals: any[]) => void;
}

export default function AIMealsWizard({ onClose, onSaveMeals }: AIMealsWizardProps) {
  const [step, setStep] = useState(1);
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);
  const [mealType, setMealType] = useState("breakfast");
  const [maxCalories, setMaxCalories] = useState(600);
  const [proteinPercent, setProteinPercent] = useState(40);
  const [carbsPercent, setCarbsPercent] = useState(35);
  const [fatsPercent, setFatsPercent] = useState(25);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedRecipes, setSelectedRecipes] = useState<number[]>([]);
  const [showDetails, setShowDetails] = useState<any>(null);
  const [showAddFood, setShowAddFood] = useState(false);
  const [showAddRecipe, setShowAddRecipe] = useState(false);

  // Add Food Item state
  const [foodName, setFoodName] = useState("");
  const [foodCalories, setFoodCalories] = useState("");
  const [foodProtein, setFoodProtein] = useState("");
  const [foodCarbs, setFoodCarbs] = useState("");
  const [foodFats, setFoodFats] = useState("");
  const [foodServingSize, setFoodServingSize] = useState("");

  // Add Recipe state
  const [recipeName, setRecipeName] = useState("");
  const [recipeIngredients, setRecipeIngredients] = useState<any[]>([]);
  const [recipeInstructions, setRecipeInstructions] = useState("");
  const [currentIngredient, setCurrentIngredient] = useState({
    name: "", serving_size: "", quantity: "1", calories: "", protein: "", carbs: "", fats: ""
  });

  const toggleDietaryPreference = (pref: string) => {
    setDietaryPreferences(prev =>
      prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
    );
  };

  const adjustMacros = (type: 'protein' | 'carbs' | 'fats', value: number) => {
    if (type === 'protein') {
      const remaining = 100 - value;
      const carbFatRatio = (carbsPercent + fatsPercent) > 0 ? carbsPercent / (carbsPercent + fatsPercent) : 0.5;
      setProteinPercent(value);
      setCarbsPercent(Math.round(remaining * carbFatRatio));
      setFatsPercent(remaining - Math.round(remaining * carbFatRatio));
    } else if (type === 'carbs') {
      const newCarbs = value;
      const remainingForFat = 100 - proteinPercent - newCarbs;
      if (remainingForFat < 0) {
        setCarbsPercent(newCarbs + remainingForFat);
        setFatsPercent(0);
      } else {
        setCarbsPercent(newCarbs);
        setFatsPercent(remainingForFat);
      }
    } else if (type === 'fats') {
      const newFats = value;
      const remainingForCarbs = 100 - proteinPercent - newFats;
      if (remainingForCarbs < 0) {
        setFatsPercent(newFats + remainingForCarbs);
        setCarbsPercent(0);
      } else {
        setFatsPercent(newFats);
        setCarbsPercent(remainingForCarbs);
      }
    }
  };

  const searchRecipes = async () => {
    setIsGenerating(true);
    try {
      const generatedRecipes = await generateRecipes(
        mealType, 
        maxCalories, 
        dietaryPreferences, 
        { protein: proteinPercent, carbs: carbsPercent, fats: fatsPercent }
      );
      setRecipes(generatedRecipes);
      setStep(4);
    } catch (error) {
      console.error("Error generating recipes:", error);
      // Fallback mock if error
      setRecipes([{name: "Mock Recipe", calories: 500, protein: 40, carbs: 40, fats: 20, instructions: "Mix ingredients."}]);
      setStep(4);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddToLibrary = () => {
    const mealsToAdd = recipes.filter((_, idx) => selectedRecipes.includes(idx)).map(recipe => ({
      ...recipe,
      meal_slot: mealType,
      source: "ai"
    }));
    
    // In a real app this would save to database
    // For now we simulate success
    setTimeout(() => {
        onSaveMeals(mealsToAdd); // Optional callback
        setStep(5);
    }, 500);
  };

  const toggleRecipeSelection = (idx: number) => {
    setSelectedRecipes(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  const handleAddFoodItem = () => {
    if (!foodName.trim() || !foodCalories) return;
    const meal = {
        name: foodName,
        calories: parseFloat(foodCalories),
        protein: parseFloat(foodProtein) || 0,
        carbs: parseFloat(foodCarbs) || 0,
        fats: parseFloat(foodFats) || 0,
        serving_size: foodServingSize || "1 serving"
    };
    onSaveMeals([meal]);
    setShowAddFood(false);
    setFoodName("");
    setFoodCalories("");
  };

  const handleAddIngredient = () => {
    if (!currentIngredient.name) return;
    setRecipeIngredients([...recipeIngredients, { ...currentIngredient }]);
    setCurrentIngredient({
        name: "", serving_size: "", quantity: "1", calories: "", protein: "", carbs: "", fats: ""
    });
  };

  const handleAddRecipe = () => {
      if (!recipeName) return;
      const totalCals = recipeIngredients.reduce((acc, curr) => acc + (parseFloat(curr.calories) || 0), 0);
      const totalPro = recipeIngredients.reduce((acc, curr) => acc + (parseFloat(curr.protein) || 0), 0);
      const totalCarbs = recipeIngredients.reduce((acc, curr) => acc + (parseFloat(curr.carbs) || 0), 0);
      const totalFats = recipeIngredients.reduce((acc, curr) => acc + (parseFloat(curr.fats) || 0), 0);

      const meal = {
          name: recipeName,
          calories: totalCals,
          protein: totalPro,
          carbs: totalCarbs,
          fats: totalFats,
          foods: recipeIngredients,
          instructions: recipeInstructions
      };
      onSaveMeals([meal]);
      setShowAddRecipe(false);
      setRecipeName("");
      setRecipeIngredients([]);
  };

  return (
    <>
      <Modal open={true} onOpenChange={onClose} title="AI Meal Curator" className="max-w-3xl h-[800px]">
          {/* Progress Bar */}
          <div className="flex gap-2 mb-6">
            {[1, 2, 3, 4, 5].map(s => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition-all ${
                  s <= step
                    ? "bg-gradient-to-r from-pink-500 to-rose-500"
                    : "bg-white/10"
                }`}
              />
            ))}
          </div>

          <div className="flex-1 overflow-y-auto pb-20 custom-scrollbar min-h-[400px]">
            {/* Step 1: Welcome */}
            {step === 1 && (
              <div className="space-y-8 text-center pt-8">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-500/20 to-rose-500/20 border border-pink-500/30 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(236,72,153,0.3)]">
                  <ChefHat className="w-12 h-12 text-pink-500" />
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-white mb-3">
                    Welcome to AI Meal Curator!
                  </h3>
                  <p className="text-tork-textMuted max-w-xl mx-auto">
                    This wizard will help you discover personalized meal recipes that perfectly match your nutritional goals and dietary preferences.
                  </p>
                </div>
                <Card className="bg-gradient-to-r from-pink-500/5 to-rose-500/5 border border-pink-500/20 p-6 max-w-xl mx-auto text-left">
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-pink-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-300">
                        <span className="font-bold text-white">What you'll get:</span> AI-generated recipes with exact macros, detailed ingredients with portions, and step-by-step cooking instructions.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* Step 2: Preferences */}
            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <Label className="text-lg text-white mb-4 block">Meal Type</Label>
                  <SelectNative 
                    value={mealType} 
                    onChange={(e) => setMealType(e.target.value)}
                    options={[
                        { label: '🌅 Breakfast', value: 'breakfast' },
                        { label: '🌞 Lunch', value: 'lunch' },
                        { label: '🌙 Dinner', value: 'dinner' },
                        { label: '🍎 Snack', value: 'snack' },
                    ]}
                    className="h-14 text-lg border-white/10 bg-[#0B0E14]"
                  />
                </div>

                <div>
                  <Label className="text-lg text-white mb-4 block">Dietary Preferences</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {DIETARY_PREFERENCES.map(pref => (
                      <div
                        key={pref}
                        onClick={() => toggleDietaryPreference(pref)}
                        className={`p-4 cursor-pointer transition-all rounded-xl border flex items-center gap-3 ${
                          dietaryPreferences.includes(pref)
                            ? "bg-pink-500/20 border-pink-500 text-white"
                            : "bg-[#0B0E14] border-white/10 text-gray-400 hover:border-white/30"
                        }`}
                      >
                        <Checkbox
                          checked={dietaryPreferences.includes(pref)}
                          onChange={() => {}}
                          className="pointer-events-none"
                        />
                        <span className="font-medium text-sm">{pref}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Macros */}
            {step === 3 && (
              <div className="space-y-8">
                <div>
                  <Label className="text-lg text-white mb-4 block">
                    Maximum Calories: <span className="text-pink-500 font-mono">{maxCalories}</span>
                  </Label>
                  <Slider
                    value={maxCalories}
                    onChange={(e) => setMaxCalories(parseInt(e.target.value))}
                    min={200}
                    max={1500}
                    step={50}
                    className="mb-2"
                  />
                </div>

                <Card className="bg-[#0B0E14] border border-white/10 p-6">
                  <h4 className="font-bold text-white mb-6 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-pink-500" />
                    Macro Distribution
                  </h4>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between mb-2">
                        <Label>Protein: {proteinPercent}%</Label>
                        <span className="text-sm text-green-500 font-mono font-bold">
                          ~{Math.round((maxCalories * proteinPercent / 100) / 4)}g
                        </span>
                      </div>
                      <Slider
                        value={proteinPercent}
                        onChange={(e) => adjustMacros('protein', parseInt(e.target.value))}
                        min={20}
                        max={60}
                        step={5}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between mb-2">
                        <Label>Carbs: {carbsPercent}%</Label>
                        <span className="text-sm text-blue-500 font-mono font-bold">
                          ~{Math.round((maxCalories * carbsPercent / 100) / 4)}g
                        </span>
                      </div>
                      <Slider
                        value={carbsPercent}
                        onChange={(e) => adjustMacros('carbs', parseInt(e.target.value))}
                        min={10}
                        max={60}
                        step={5}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between mb-2">
                        <Label>Fats: {fatsPercent}%</Label>
                        <span className="text-sm text-yellow-500 font-mono font-bold">
                          ~{Math.round((maxCalories * fatsPercent / 100) / 9)}g
                        </span>
                      </div>
                      <Slider
                        value={fatsPercent}
                        onChange={(e) => adjustMacros('fats', parseInt(e.target.value))}
                        min={10}
                        max={50}
                        step={5}
                      />
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* Step 4: Results */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="flex gap-2">
                  <Button
                    onClick={() => setShowAddFood(true)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-dashed border-tork-accentBlue/50 text-tork-accentBlue hover:bg-tork-accentBlue/10"
                  >
                    <Utensils className="w-4 h-4 mr-2" />
                    Add Food Item
                  </Button>
                  <Button
                    onClick={() => setShowAddRecipe(true)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-dashed border-violet-500/50 text-violet-400 hover:bg-violet-500/10"
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Add Recipe
                  </Button>
                </div>

                <div className="space-y-3">
                    {recipes.map((recipe, idx) => (
                    <Card
                        key={idx}
                        className={`p-4 transition-all cursor-pointer border ${
                        selectedRecipes.includes(idx)
                            ? "bg-pink-500/10 border-pink-500"
                            : "bg-[#151A25] border-white/5 hover:border-white/20"
                        }`}
                        onClick={() => toggleRecipeSelection(idx)}
                    >
                        <div className="flex items-start gap-4">
                        <div className={`mt-1 w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedRecipes.includes(idx) ? 'bg-pink-500 border-pink-500' : 'border-gray-500'}`}>
                            {selectedRecipes.includes(idx) && <CheckCircle size={14} className="text-white" />}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-white text-lg mb-2">{recipe.name}</h4>
                            <div className="flex gap-2 flex-wrap mb-3">
                            <Badge className="text-orange-400 bg-orange-400/10 border-orange-400/20">
                                {Math.round(recipe.calories)} cal
                            </Badge>
                            <Badge className="text-green-400 bg-green-400/10 border-green-400/20">
                                {Math.round(recipe.protein)}g P
                            </Badge>
                            <Badge className="text-blue-400 bg-blue-400/10 border-blue-400/20">
                                {Math.round(recipe.carbs)}g C
                            </Badge>
                            <Badge className="text-yellow-400 bg-yellow-400/10 border-yellow-400/20">
                                {Math.round(recipe.fats)}g F
                            </Badge>
                            </div>
                            <Button
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowDetails(recipe);
                            }}
                            variant="link"
                            className="text-pink-400 hover:text-pink-300 h-auto p-0 text-xs"
                            >
                            View details & instructions →
                            </Button>
                        </div>
                        </div>
                    </Card>
                    ))}
                </div>
              </div>
            )}

            {/* Step 5: Success */}
            {step === 5 && (
              <div className="text-center py-12 flex flex-col items-center justify-center h-[400px]">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-6 shadow-lg shadow-green-500/30">
                  <CheckCircle className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-3">
                  Meals Saved!
                </h3>
                <p className="text-tork-textMuted mb-8 text-lg">
                  Successfully added to your library.
                </p>
                <Button
                    onClick={onClose}
                    className="bg-white text-black hover:bg-gray-200 px-8 py-3 font-bold"
                >
                    Close
                </Button>
              </div>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="border-t border-white/10 pt-4 flex justify-between mt-auto bg-[#151A25] -mx-4 px-6 pb-2">
            {step > 1 && step < 5 && (
              <Button
                onClick={() => setStep(step - 1)}
                variant="outline"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}

            {step < 3 && (
              <Button
                onClick={() => setStep(step + 1)}
                className="ml-auto bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}

            {step === 3 && (
              <Button
                onClick={searchRecipes}
                disabled={isGenerating}
                className="ml-auto bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white shadow-[0_0_20px_rgba(236,72,153,0.3)]"
              >
                {isGenerating ? (
                  <>Generating...</>
                ) : (
                  <>
                    Generate Recipes
                    <Brain className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            )}

            {step === 4 && (
              <Button
                onClick={handleAddToLibrary}
                disabled={selectedRecipes.length === 0}
                className="ml-auto bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold"
              >
                Add {selectedRecipes.length} to Library
                <Plus className="w-5 h-5 ml-2" />
              </Button>
            )}
          </div>
      </Modal>

      {/* Recipe Details Modal */}
      <Modal open={!!showDetails} onOpenChange={() => setShowDetails(null)} title={showDetails?.name || 'Recipe'} className="max-w-md">
         <div className="space-y-4">
             {showDetails && (
                 <>
                    <Card className="bg-white/5 p-4 border-white/10">
                        <div className="grid grid-cols-4 gap-2 text-center">
                            <div><p className="text-xs text-tork-textMuted">Cal</p><p className="font-bold text-white">{Math.round(showDetails.calories)}</p></div>
                            <div><p className="text-xs text-tork-textMuted">Pro</p><p className="font-bold text-green-400">{Math.round(showDetails.protein)}g</p></div>
                            <div><p className="text-xs text-tork-textMuted">Carb</p><p className="font-bold text-blue-400">{Math.round(showDetails.carbs)}g</p></div>
                            <div><p className="text-xs text-tork-textMuted">Fat</p><p className="font-bold text-yellow-400">{Math.round(showDetails.fats)}g</p></div>
                        </div>
                    </Card>
                    
                    <div>
                        <h4 className="font-bold text-white mb-2 text-sm">Ingredients</h4>
                        <div className="space-y-2">
                            {showDetails.foods?.map((f: any, i: number) => (
                                <div key={i} className="flex justify-between text-sm p-2 bg-white/5 rounded">
                                    <span className="text-white">{f.name}</span>
                                    <span className="text-tork-textMuted">{f.quantity} {f.serving_size}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {showDetails.instructions && (
                        <div className="bg-pink-500/10 border border-pink-500/20 p-4 rounded-xl">
                            <h4 className="font-bold text-pink-400 mb-2 text-sm">Instructions</h4>
                            <p className="text-sm text-gray-300 whitespace-pre-line">{showDetails.instructions}</p>
                        </div>
                    )}
                 </>
             )}
             <Button className="w-full" onClick={() => setShowDetails(null)}>Close</Button>
         </div>
      </Modal>

      {/* Add Food Modal */}
      <Modal open={showAddFood} onOpenChange={setShowAddFood} title="Add Custom Food" className="max-w-md">
          <div className="space-y-4">
              <div>
                  <Label>Food Name</Label>
                  <Input value={foodName} onChange={e => setFoodName(e.target.value)} placeholder="e.g. Greek Yogurt" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div><Label>Calories</Label><Input type="number" value={foodCalories} onChange={e => setFoodCalories(e.target.value)} /></div>
                  <div><Label>Serving</Label><Input value={foodServingSize} onChange={e => setFoodServingSize(e.target.value)} placeholder="1 cup" /></div>
                  <div><Label>Protein (g)</Label><Input type="number" value={foodProtein} onChange={e => setFoodProtein(e.target.value)} /></div>
                  <div><Label>Carbs (g)</Label><Input type="number" value={foodCarbs} onChange={e => setFoodCarbs(e.target.value)} /></div>
                  <div><Label>Fats (g)</Label><Input type="number" value={foodFats} onChange={e => setFoodFats(e.target.value)} /></div>
              </div>
              <Button onClick={handleAddFoodItem} className="w-full">Save Food</Button>
          </div>
      </Modal>

      {/* Add Recipe Modal (Simplified) */}
      <Modal open={showAddRecipe} onOpenChange={setShowAddRecipe} title="Create Custom Recipe" className="max-w-lg">
          <div className="space-y-4">
              <div>
                  <Label>Recipe Name</Label>
                  <Input value={recipeName} onChange={e => setRecipeName(e.target.value)} />
              </div>
              
              <div className="p-4 border border-white/10 rounded-xl bg-white/5">
                  <Label className="mb-2 block text-tork-accentBlue">Add Ingredient</Label>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                      <Input placeholder="Name" value={currentIngredient.name} onChange={e => setCurrentIngredient({...currentIngredient, name: e.target.value})} />
                      <Input placeholder="Cals" type="number" value={currentIngredient.calories} onChange={e => setCurrentIngredient({...currentIngredient, calories: e.target.value})} />
                  </div>
                  <Button size="sm" variant="outline" onClick={handleAddIngredient} className="w-full"><Plus size={14} className="mr-1"/> Add to List</Button>
              </div>

              {recipeIngredients.length > 0 && (
                  <div className="space-y-1">
                      {recipeIngredients.map((ing, i) => (
                          <div key={i} className="text-xs flex justify-between p-2 bg-white/5 rounded">
                              <span>{ing.name}</span>
                              <span>{ing.calories} kcal</span>
                          </div>
                      ))}
                  </div>
              )}

              <Button onClick={handleAddRecipe} className="w-full">Save Recipe</Button>
          </div>
      </Modal>
    </>
  );
}
