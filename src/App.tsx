import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import AuthScreen from './AuthScreen'
import { supabaseClient, supabaseConfigured } from './lib/supabase'
import './App.css'

type Category = 'Produce' | 'Dairy' | 'Pantry' | 'Bakery' | 'Meat & seafood' | 'Other'
type View = 'Home' | 'Pantry' | 'Recipes' | 'Meal planner' | 'Shopping list'
type PantryItem = {
  id: string
  name: string
  category: Category
  quantity: number
  unit: string
  expiresOn: string
  lowAt: number
  color: string
  image: string
}
type Recipe = {
  name: string
  description: string
  time: number
  category: string
  image: string
  color: string
  ingredients: string[]
}

type PantrySeedDetails = Omit<PantryItem, 'id' | 'image'>

const categoryImages: Record<Category, string> = {
  Produce: '/images/market-produce.jpg',
  Dairy: '/images/whole-milk.jpg',
  Pantry: '/images/oatmeal.jpg',
  Bakery: '/images/sourdough.jpg',
  'Meat & seafood': '/images/market-produce.jpg',
  Other: '/images/market-produce.jpg',
}

const startingItems: PantryItem[] = [
  { id: '1', name: 'Avocado', category: 'Produce', quantity: 2, unit: 'pcs', expiresOn: '2026-12-27', lowAt: 1, color: 'lime', image: '/images/avocado.jpg' },
  { id: '2', name: 'Whole milk', category: 'Dairy', quantity: 1, unit: 'L', expiresOn: '2026-12-26', lowAt: 1, color: 'blue', image: '/images/whole-milk.jpg' },
  { id: '3', name: 'Sourdough bread', category: 'Bakery', quantity: 1, unit: 'loaf', expiresOn: '2026-12-29', lowAt: 1, color: 'peach', image: '/images/sourdough.jpg' },
  { id: '4', name: 'Cherry tomatoes', category: 'Produce', quantity: 350, unit: 'g', expiresOn: '2026-12-30', lowAt: 150, color: 'pink', image: '/images/cherry-tomatoes.jpg' },
  { id: '5', name: 'Greek yogurt', category: 'Dairy', quantity: 2, unit: 'cups', expiresOn: '2027-01-03', lowAt: 1, color: 'lavender', image: '/images/greek-yogurt.jpg' },
  { id: '6', name: 'Free-range eggs', category: 'Dairy', quantity: 4, unit: 'pcs', expiresOn: '2027-01-04', lowAt: 3, color: 'yellow', image: '/images/eggs.jpg' },
  { id: '7', name: 'Baby spinach', category: 'Produce', quantity: 90, unit: 'g', expiresOn: '2026-12-26', lowAt: 100, color: 'mint', image: '/images/spinach.jpg' },
  { id: '8', name: 'Rolled oats', category: 'Pantry', quantity: 800, unit: 'g', expiresOn: '2027-05-01', lowAt: 200, color: 'sand', image: '/images/oatmeal.jpg' },
]

const additionalItems: PantryItem[] = [
  { id: '9', name: 'Bananas', category: 'Produce', quantity: 5, unit: 'pcs', expiresOn: '2026-12-30', lowAt: 2, color: 'yellow', image: '/images/market-produce.jpg' },
  { id: '10', name: 'Lemons', category: 'Produce', quantity: 3, unit: 'pcs', expiresOn: '2027-01-05', lowAt: 1, color: 'yellow', image: '/images/market-produce.jpg' },
  { id: '11', name: 'Red onions', category: 'Produce', quantity: 3, unit: 'pcs', expiresOn: '2027-01-07', lowAt: 1, color: 'pink', image: '/images/market-produce.jpg' },
  { id: '12', name: 'Chickpeas', category: 'Pantry', quantity: 2, unit: 'cans', expiresOn: '2027-07-01', lowAt: 1, color: 'sand', image: '/images/oatmeal.jpg' },
  { id: '13', name: 'Brown rice', category: 'Pantry', quantity: 750, unit: 'g', expiresOn: '2027-09-01', lowAt: 200, color: 'sand', image: '/images/oatmeal.jpg' },
  { id: '14', name: 'Extra virgin olive oil', category: 'Pantry', quantity: 500, unit: 'ml', expiresOn: '2027-08-01', lowAt: 100, color: 'lime', image: '/images/market-produce.jpg' },
  { id: '15', name: 'Cheddar cheese', category: 'Dairy', quantity: 250, unit: 'g', expiresOn: '2027-01-08', lowAt: 50, color: 'yellow', image: '/images/greek-yogurt.jpg' },
  { id: '16', name: 'Carrots', category: 'Produce', quantity: 6, unit: 'pcs', expiresOn: '2027-01-02', lowAt: 2, color: 'peach', image: '/images/market-produce.jpg' },
  { id: '17', name: 'Chicken breast', category: 'Meat & seafood', quantity: 2, unit: 'portions', expiresOn: '2026-12-29', lowAt: 1, color: 'peach', image: '/images/market-produce.jpg' },
]

const productDefinitions: PantrySeedDetails[] = [
  { name: 'Apples', category: 'Produce', quantity: 6, unit: 'pcs', expiresOn: '2027-01-08', lowAt: 2, color: 'pink' },
  { name: 'Oranges', category: 'Produce', quantity: 4, unit: 'pcs', expiresOn: '2027-01-05', lowAt: 2, color: 'peach' },
  { name: 'Limes', category: 'Produce', quantity: 2, unit: 'pcs', expiresOn: '2027-01-06', lowAt: 1, color: 'lime' },
  { name: 'Garlic', category: 'Produce', quantity: 1, unit: 'bulb', expiresOn: '2027-02-01', lowAt: 1, color: 'sand' },
  { name: 'Fresh ginger', category: 'Produce', quantity: 100, unit: 'g', expiresOn: '2027-01-12', lowAt: 25, color: 'sand' },
  { name: 'Potatoes', category: 'Produce', quantity: 1.5, unit: 'kg', expiresOn: '2027-02-10', lowAt: 0.5, color: 'sand' },
  { name: 'Sweet potatoes', category: 'Produce', quantity: 2, unit: 'pcs', expiresOn: '2027-01-12', lowAt: 1, color: 'peach' },
  { name: 'Bell peppers', category: 'Produce', quantity: 3, unit: 'pcs', expiresOn: '2027-01-02', lowAt: 1, color: 'pink' },
  { name: 'Broccoli', category: 'Produce', quantity: 1, unit: 'head', expiresOn: '2026-12-31', lowAt: 1, color: 'mint' },
  { name: 'Cucumber', category: 'Produce', quantity: 1, unit: 'pc', expiresOn: '2027-01-01', lowAt: 1, color: 'mint' },
  { name: 'Zucchini', category: 'Produce', quantity: 2, unit: 'pcs', expiresOn: '2027-01-03', lowAt: 1, color: 'lime' },
  { name: 'Cremini mushrooms', category: 'Produce', quantity: 250, unit: 'g', expiresOn: '2026-12-30', lowAt: 75, color: 'sand' },
  { name: 'Romaine lettuce', category: 'Produce', quantity: 1, unit: 'head', expiresOn: '2026-12-31', lowAt: 1, color: 'mint' },
  { name: 'Strawberries', category: 'Produce', quantity: 250, unit: 'g', expiresOn: '2026-12-29', lowAt: 75, color: 'pink' },
  { name: 'Blueberries', category: 'Produce', quantity: 125, unit: 'g', expiresOn: '2026-12-31', lowAt: 50, color: 'lavender' },
  { name: 'Fresh cilantro', category: 'Produce', quantity: 1, unit: 'bunch', expiresOn: '2026-12-29', lowAt: 1, color: 'mint' },
  { name: 'Fresh basil', category: 'Produce', quantity: 1, unit: 'bunch', expiresOn: '2026-12-29', lowAt: 1, color: 'mint' },
  { name: 'Parmesan', category: 'Dairy', quantity: 150, unit: 'g', expiresOn: '2027-01-18', lowAt: 30, color: 'yellow' },
  { name: 'Salted butter', category: 'Dairy', quantity: 1, unit: 'block', expiresOn: '2027-02-01', lowAt: 1, color: 'yellow' },
  { name: 'Cream cheese', category: 'Dairy', quantity: 200, unit: 'g', expiresOn: '2027-01-08', lowAt: 50, color: 'blue' },
  { name: 'Cottage cheese', category: 'Dairy', quantity: 1, unit: 'tub', expiresOn: '2027-01-06', lowAt: 1, color: 'blue' },
  { name: 'Sour cream', category: 'Dairy', quantity: 1, unit: 'tub', expiresOn: '2027-01-09', lowAt: 1, color: 'blue' },
  { name: 'Black beans', category: 'Pantry', quantity: 3, unit: 'cans', expiresOn: '2027-11-01', lowAt: 1, color: 'sand' },
  { name: 'Green lentils', category: 'Pantry', quantity: 500, unit: 'g', expiresOn: '2027-10-01', lowAt: 150, color: 'sand' },
  { name: 'Quinoa', category: 'Pantry', quantity: 400, unit: 'g', expiresOn: '2027-08-01', lowAt: 100, color: 'sand' },
  { name: 'Jasmine rice', category: 'Pantry', quantity: 1, unit: 'kg', expiresOn: '2027-11-01', lowAt: 250, color: 'sand' },
  { name: 'Penne pasta', category: 'Pantry', quantity: 500, unit: 'g', expiresOn: '2027-12-01', lowAt: 125, color: 'sand' },
  { name: 'Spaghetti', category: 'Pantry', quantity: 500, unit: 'g', expiresOn: '2027-12-01', lowAt: 125, color: 'sand' },
  { name: 'Canned tomatoes', category: 'Pantry', quantity: 3, unit: 'cans', expiresOn: '2027-10-01', lowAt: 1, color: 'pink' },
  { name: 'Coconut milk', category: 'Pantry', quantity: 2, unit: 'cans', expiresOn: '2027-09-01', lowAt: 1, color: 'blue' },
  { name: 'Peanut butter', category: 'Pantry', quantity: 1, unit: 'jar', expiresOn: '2027-08-01', lowAt: 1, color: 'peach' },
  { name: 'Almonds', category: 'Pantry', quantity: 250, unit: 'g', expiresOn: '2027-07-01', lowAt: 75, color: 'sand' },
  { name: 'Walnuts', category: 'Pantry', quantity: 200, unit: 'g', expiresOn: '2027-07-01', lowAt: 50, color: 'sand' },
  { name: 'All-purpose flour', category: 'Pantry', quantity: 1, unit: 'kg', expiresOn: '2027-12-01', lowAt: 250, color: 'sand' },
  { name: 'Granulated sugar', category: 'Pantry', quantity: 750, unit: 'g', expiresOn: '2028-01-01', lowAt: 200, color: 'sand' },
  { name: 'Honey', category: 'Pantry', quantity: 1, unit: 'jar', expiresOn: '2028-01-01', lowAt: 1, color: 'yellow' },
  { name: 'Ground coffee', category: 'Pantry', quantity: 250, unit: 'g', expiresOn: '2027-06-01', lowAt: 75, color: 'sand' },
  { name: 'Green tea', category: 'Pantry', quantity: 20, unit: 'bags', expiresOn: '2027-10-01', lowAt: 5, color: 'mint' },
  { name: 'Tomato paste', category: 'Pantry', quantity: 2, unit: 'tubes', expiresOn: '2027-09-01', lowAt: 1, color: 'pink' },
  { name: 'Vegetable broth', category: 'Pantry', quantity: 1, unit: 'carton', expiresOn: '2027-08-01', lowAt: 1, color: 'yellow' },
  { name: 'Corn tortillas', category: 'Pantry', quantity: 1, unit: 'pack', expiresOn: '2027-01-20', lowAt: 1, color: 'yellow' },
  { name: 'Plain bagels', category: 'Bakery', quantity: 4, unit: 'pcs', expiresOn: '2027-01-02', lowAt: 1, color: 'peach' },
  { name: 'Pita bread', category: 'Bakery', quantity: 1, unit: 'pack', expiresOn: '2027-01-03', lowAt: 1, color: 'sand' },
  { name: 'Dinner rolls', category: 'Bakery', quantity: 6, unit: 'pcs', expiresOn: '2026-12-31', lowAt: 2, color: 'peach' },
  { name: 'Salmon fillet', category: 'Meat & seafood', quantity: 2, unit: 'portions', expiresOn: '2026-12-29', lowAt: 1, color: 'pink' },
  { name: 'Ground turkey', category: 'Meat & seafood', quantity: 500, unit: 'g', expiresOn: '2026-12-30', lowAt: 150, color: 'peach' },
  { name: 'Extra-firm tofu', category: 'Other', quantity: 1, unit: 'block', expiresOn: '2027-01-05', lowAt: 1, color: 'blue' },
]

const moreProductDetails: PantryItem[] = productDefinitions.map((item, index) => ({
  ...item,
  id: String(index + 18),
  image: categoryImages[item.category],
}))

const recipes: Recipe[] = [
  { name: 'Green goddess toast', description: 'Creamy avocado, garden herbs & a little lemon.', time: 15, category: 'Breakfast', image: '/images/avocado-toast.jpg', color: 'recipe-green', ingredients: ['Avocado', 'Sourdough bread', 'Greek yogurt'] },
  { name: 'Tomato & spinach pasta', description: 'A quick, cozy bowl with sweet cherry tomatoes.', time: 25, category: 'Dinner', image: '/images/tomato-pasta.jpg', color: 'recipe-peach', ingredients: ['Cherry tomatoes', 'Baby spinach'] },
  { name: 'Sunday morning oats', description: 'Warm oats topped with whatever you love.', time: 10, category: 'Breakfast', image: '/images/oatmeal.jpg', color: 'recipe-yellow', ingredients: ['Rolled oats', 'Whole milk'] },
]

const initialShopping = ['Olive oil', 'Bananas', 'Parmesan']
const categories: Category[] = ['Produce', 'Dairy', 'Pantry', 'Bakery', 'Meat & seafood', 'Other']
const pantrySeedVersion = '4'
const navItems: { label: View; icon: IconName }[] = [
  { label: 'Home', icon: 'home' },
  { label: 'Pantry', icon: 'pantry' },
  { label: 'Recipes', icon: 'book' },
  { label: 'Meal planner', icon: 'calendar' },
  { label: 'Shopping list', icon: 'cart' },
]

type IconName = 'home' | 'pantry' | 'book' | 'calendar' | 'cart' | 'search' | 'bell' | 'plus' | 'more' | 'edit' | 'trash' | 'close' | 'clock' | 'check' | 'arrow' | 'leaf' | 'chevron' | 'sparkle' | 'filter'

const iconShapes: Record<IconName, ReactNode> = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  pantry: <><path d="M4 7h16v13H4zM7 4h10v3M8 11h3M8 15h8M15 10v2" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5zM4 16h16M8 7h7M8 10h7" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
  cart: <><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L22 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  leaf: <><path d="M20 4c-9 0-15 3-15 10a6 6 0 0 0 6 6c7 0 10-7 9-16ZM5 19c3-4 6-6 11-9" /></>,
  chevron: <><path d="m8 10 4 4 4-4" /></>,
  sparkle: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
  filter: <><path d="M4 7h16M7 12h10M10 17h4" /><circle cx="8" cy="7" r="2" /><circle cx="15" cy="12" r="2" /></>,
}

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{iconShapes[name]}</svg>
}

function readStorage<T,>(key: string, fallback: T, scope = 'preview'): T {
  const saved = localStorage.getItem(`${key}:${scope}`) ?? (scope === 'preview' ? localStorage.getItem(key) : null)
  return saved === null ? fallback : JSON.parse(saved) as T
}

function readPantryItems(scope = 'preview'): PantryItem[] {
  const storageKey = `pantrymate-items:${scope}`
  const saved = localStorage.getItem(storageKey) ?? (scope === 'preview' ? localStorage.getItem('pantrymate-items') : null)
  if (saved === null) return [...startingItems, ...additionalItems, ...moreProductDetails]
  const parsed: unknown = JSON.parse(saved)
  if (!Array.isArray(parsed)) {
    console.warn('Saved pantry data was not a list; using starter items.')
    return [...startingItems, ...additionalItems, ...moreProductDetails]
  }
  const seededItems = [...startingItems, ...additionalItems, ...moreProductDetails]
  const items = parsed.flatMap((entry): PantryItem[] => {
    if (typeof entry !== 'object' || entry === null) return []
    const value = entry as Record<string, unknown>
    if (typeof value.name !== 'string') return []
    const previous = seededItems.find((item) => item.id === value.id || item.name === value.name)
    const category = categories.includes(value.category as Category) ? value.category as Category : previous?.category ?? 'Other'
    return [{
      id: typeof value.id === 'string' ? value.id : crypto.randomUUID(),
      name: value.name,
      category,
      quantity: typeof value.quantity === 'number' ? value.quantity : 1,
      unit: typeof value.unit === 'string' ? value.unit : 'pcs',
      expiresOn: typeof value.expiresOn === 'string' ? value.expiresOn : '',
      lowAt: typeof value.lowAt === 'number' ? value.lowAt : 1,
      color: typeof value.color === 'string' ? value.color : 'mint',
      image: typeof value.image === 'string' ? value.image : previous?.image ?? categoryImages[category],
    }]
  })
  if (localStorage.getItem(`pantrymate-seed-version:${scope}`) !== pantrySeedVersion) {
    const savedIds = new Set(items.map((item) => item.id))
    const newItems = [...additionalItems, ...moreProductDetails].filter((item) => !savedIds.has(item.id))
    return [...items, ...newItems]
  }
  return items
}

function getItemStatus(item: PantryItem) {
  const daysLeft = Math.ceil((new Date(`${item.expiresOn}T00:00:00`).getTime() - new Date(new Date().toDateString()).getTime()) / 86400000)
  if (daysLeft < 0) return { label: 'Expired', className: 'status-expired' }
  if (item.quantity <= item.lowAt) return { label: 'Low stock', className: 'status-low' }
  if (daysLeft <= 3) return { label: 'Use soon', className: 'status-soon' }
  return { label: 'In stock', className: 'status-good' }
}

function formatDate(date: string) {
  if (!date) return 'No date'
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function App() {
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!supabaseConfigured)
  const [authInitializationError, setAuthInitializationError] = useState('')
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const [authScreenOpen, setAuthScreenOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [loadedScope, setLoadedScope] = useState(supabaseConfigured ? '' : 'preview')
  const [items, setItems] = useState<PantryItem[]>(() => supabaseConfigured ? [] : readPantryItems())
  const [shoppingItems, setShoppingItems] = useState<string[]>(() => supabaseConfigured ? initialShopping : readStorage('pantrymate-shopping', initialShopping))
  const [checkedItems, setCheckedItems] = useState<string[]>(() => supabaseConfigured ? [] : readStorage('pantrymate-checked', []))
  const [view, setView] = useState<View>('Home')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All items')
  const [modalItem, setModalItem] = useState<PantryItem | null | undefined>(undefined)
  const [toast, setToast] = useState('')
  const [newShoppingItem, setNewShoppingItem] = useState('')
  const authUserId = authUser?.id
  const storageScope = authUserId ?? 'preview'

  useEffect(() => {
    if (!supabaseClient) return
    let active = true
    void supabaseClient.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setAuthInitializationError(error.message)
      setAuthUser(data.session?.user ?? null)
      setAuthReady(true)
    }).catch((error: unknown) => {
      if (!active) return
      setAuthInitializationError(error instanceof Error ? error.message : 'Could not load the Supabase session.')
      setAuthReady(true)
    })
    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
      setAuthUser(session?.user ?? null)
      setAuthReady(true)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!supabaseConfigured || !authReady || !authUserId) return
    // Load account-scoped browser data only after Supabase identifies the user.
    // oxlint-disable-next-line react/set-state-in-effect
    setItems(readPantryItems(authUserId))
    setShoppingItems(readStorage('pantrymate-shopping', initialShopping, authUserId))
    setCheckedItems(readStorage('pantrymate-checked', [], authUserId))
    setLoadedScope(authUserId)
  }, [authReady, authUserId])

  useEffect(() => {
    if (loadedScope !== storageScope) return
    localStorage.setItem(`pantrymate-items:${storageScope}`, JSON.stringify(items))
    localStorage.setItem(`pantrymate-seed-version:${storageScope}`, pantrySeedVersion)
  }, [items, loadedScope, storageScope])
  useEffect(() => {
    if (loadedScope === storageScope) localStorage.setItem(`pantrymate-shopping:${storageScope}`, JSON.stringify(shoppingItems))
  }, [loadedScope, shoppingItems, storageScope])
  useEffect(() => {
    if (loadedScope === storageScope) localStorage.setItem(`pantrymate-checked:${storageScope}`, JSON.stringify(checkedItems))
  }, [checkedItems, loadedScope, storageScope])

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === 'All items' || item.category === categoryFilter
    return matchesSearch && matchesCategory
  }), [items, search, categoryFilter])

  const lowStock = items.filter((item) => item.quantity <= item.lowAt)
  const expiringItems = items.filter((item) => {
    const status = getItemStatus(item).label
    return status === 'Use soon' || status === 'Expired'
  })

  function notify(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  async function signOut() {
    if (!supabaseClient) {
      setAuthScreenOpen(true)
      setAccountMenuOpen(false)
      return
    }
    try {
      const { error } = await supabaseClient.auth.signOut()
      if (error) {
        notify(`Could not sign out: ${error.message}`)
        return
      }
      setAccountMenuOpen(false)
    } catch (error) {
      notify(`Could not sign out: ${error instanceof Error ? error.message : 'Please try again.'}`)
    }
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name')).trim()
    if (!name) return
    const item: PantryItem = {
      id: modalItem?.id ?? crypto.randomUUID(),
      name,
      category: String(form.get('category')) as Category,
      quantity: Number(form.get('quantity')),
      unit: String(form.get('unit')).trim() || 'pcs',
      expiresOn: String(form.get('expiresOn')),
      lowAt: Number(form.get('lowAt')),
      color: modalItem?.color ?? 'mint',
      image: modalItem?.image ?? categoryImages[String(form.get('category')) as Category],
    }
    setItems((current) => modalItem ? current.map((entry) => entry.id === item.id ? item : entry) : [item, ...current])
    setModalItem(undefined)
    notify(modalItem ? 'Pantry item updated' : 'Added to your pantry')
  }

  function removeItem(item: PantryItem) {
    if (!window.confirm(`Remove ${item.name} from your pantry?`)) return
    setItems((current) => current.filter((entry) => entry.id !== item.id))
    notify(`${item.name} removed`)
  }

  function addToShopping(name: string) {
    setShoppingItems((current) => current.some((item) => item.toLowerCase() === name.toLowerCase()) ? current : [...current, name])
    setView('Shopping list')
    notify('Added to your shopping list')
  }

  function handleShoppingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = newShoppingItem.trim()
    if (!name || shoppingItems.some((item) => item.toLowerCase() === name.toLowerCase())) return
    setShoppingItems((current) => [...current, name])
    setNewShoppingItem('')
  }

  const pageTitle = view === 'Home' ? 'Your kitchen, in rhythm.' : view
  const displayName = typeof authUser?.user_metadata.full_name === 'string'
    ? authUser.user_metadata.full_name
    : authUser?.email ?? (supabaseConfigured ? 'PantryMate' : 'Emily Morgan')
  const profileInitial = displayName.trim().charAt(0).toUpperCase() || 'P'

  if (supabaseConfigured && authUser && passwordRecovery) {
    return <AuthScreen client={supabaseClient} recoveryMode onPasswordUpdated={() => { setPasswordRecovery(false); notify('Password updated') }} />
  }
  if (supabaseConfigured && (!authReady || (authUser && loadedScope !== authUser.id))) {
    return <main className="auth-loading"><span className="brand-mark"><Icon name="leaf" size={21} /></span><p>Preparing your kitchen…</p></main>
  }
  if (supabaseConfigured && !authUser) {
    return <AuthScreen client={supabaseClient} initialError={authInitializationError} />
  }
  if (!supabaseConfigured && authScreenOpen) {
    return <AuthScreen client={null} onClose={() => setAuthScreenOpen(false)} />
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setView('Home') }}>
          <span className="brand-mark"><Icon name="leaf" size={21} /></span>
          <span>pantry<span className="brand-dot">.</span></span>
        </a>
        <div className="household-switch">
          <div className="household-avatar">H</div>
          <div className="household-copy"><span>YOUR HOUSEHOLD</span><strong>Home kitchen</strong></div>
          <Icon name="chevron" size={16} />
        </div>
        <p className="sidebar-label">MENU</p>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button key={item.label} className={`nav-link ${view === item.label ? 'active' : ''}`} onClick={() => { setView(item.label); setCategoryFilter('All items') }}>
              <Icon name={item.icon} size={19} /><span>{item.label}</span>
              {item.label === 'Shopping list' && shoppingItems.length > 0 && <span className="nav-count">{shoppingItems.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="sidebar-tip">
          <div className="tip-icon"><Icon name="sparkle" size={18} /></div>
          <strong>A little less waste,<br />a lot more delicious.</strong>
          <p>You're building a more thoughtful kitchen, one meal at a time.</p>
          <div className="tip-progress"><span /></div>
          <small>3 day streak <span>Keep it going</span></small>
        </div>
        <div className="sidebar-bottom">
          <div className="profile-avatar">{profileInitial}</div>
          <div className="profile-copy"><strong>{displayName}</strong><span>{authUser?.email ?? 'Local preview'}</span></div>
          <button className="icon-button profile-more" aria-label={authUser ? 'Sign out' : 'Sign in'} onClick={() => void signOut()}><Icon name="more" /></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Home</span><span className="crumb-slash">/</span><strong>{view}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={18} />
              <input aria-label="Search pantry" placeholder="Search your pantry..." value={search} onChange={(event) => setSearch(event.target.value)} />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => notify(`${expiringItems.length} items need a little attention`)}>
              <Icon name="bell" size={19} />{expiringItems.length > 0 && <span className="notification-dot" />}
            </button>
            <div className="account-menu-wrap">
              <button className="top-avatar" aria-label="Account menu" aria-expanded={accountMenuOpen} onClick={() => setAccountMenuOpen((open) => !open)}>{profileInitial}</button>
              {accountMenuOpen && <div className="account-popover">
                <strong>{displayName}</strong>
                <span>{authUser?.email ?? 'Local preview — not signed in'}</span>
                {!supabaseConfigured && <small>Connect Supabase to enable secure accounts.</small>}
                <button onClick={() => void signOut()}>{authUser ? 'Sign out' : 'Sign in'}</button>
              </div>}
            </div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">{view === 'Home' ? 'THURSDAY, DECEMBER 25' : 'YOUR KITCHEN, YOUR WAY'}</p>
              <h1>{pageTitle}</h1>
              <p className="page-subtitle">{view === 'Home' ? 'A fresh look at what you have and what’s cooking.' : view === 'Pantry' ? 'Everything in your kitchen, all in one happy place.' : view === 'Recipes' ? 'Good things to make with what you already have.' : view === 'Meal planner' ? 'A little plan makes the week taste better.' : 'The little list that makes your next shop easier.'}</p>
            </div>
            <button className="button button-primary" onClick={() => view === 'Shopping list' ? document.getElementById('shopping-input')?.focus() : setModalItem(null)}>
              <Icon name="plus" size={18} />{view === 'Shopping list' ? 'Add item' : 'Add pantry item'}
            </button>
          </div>

          {(view === 'Home' || view === 'Pantry') && (
            <>
              {view === 'Home' && <section className="welcome-banner">
                <div className="welcome-copy">
                  <span className="welcome-kicker"><Icon name="sparkle" size={14} /> YOUR KITCHEN TODAY</span>
                  <h2>Make room for<br /><em>something good.</em></h2>
                  <p>Good food starts with knowing what’s already in your kitchen.</p>
                  <button className="button button-light" onClick={() => setView('Recipes')}>Find a recipe <Icon name="arrow" size={16} /></button>
                </div>
                <div className="welcome-art" aria-hidden="true">
                <img className="welcome-photo" src="/images/market-produce.jpg" alt="" />
                </div>
                <span className="banner-decoration">✳</span>
              </section>}

              <section className="stats-grid" aria-label="Pantry summary">
                <div className="stat-card">
                  <div className="stat-icon stat-icon-green"><Icon name="pantry" size={19} /></div>
                  <span className="stat-label">IN YOUR PANTRY</span><strong className="stat-value">{items.length}<small> items</small></strong>
                  <span className="stat-note">Looking well stocked <span className="note-spark">↗</span></span>
                </div>
                <div className="stat-card">
                  <div className="stat-icon stat-icon-amber"><Icon name="clock" size={19} /></div>
                  <span className="stat-label">USE THESE SOON</span><strong className="stat-value">{expiringItems.length}<small> items</small></strong>
                  <span className="stat-note">{expiringItems.length ? 'A little love before they go' : 'Nothing expiring soon'}</span>
                </div>
                <div className="stat-card">
                  <div className="stat-icon stat-icon-rose"><Icon name="filter" size={19} /></div>
                  <span className="stat-label">RUNNING LOW</span><strong className="stat-value">{lowStock.length}<small> items</small></strong>
                  <span className="stat-note">{lowStock.length ? 'Add them to your next shop' : 'You’re all topped up'}</span>
                </div>
                <div className="stat-card stat-card-recipes">
                  <div className="stat-icon stat-icon-lilac"><Icon name="book" size={19} /></div>
                  <span className="stat-label">READY TO MAKE</span><strong className="stat-value">{recipes.length}<small> recipes</small></strong>
                  <span className="stat-note">Made for what you have <span className="note-spark">✦</span></span>
                </div>
              </section>

              <div className="content-grid">
                <section className="panel inventory-panel">
                  <div className="panel-heading">
                    <div><h2>{view === 'Home' ? 'In your pantry' : 'Everything on hand'}</h2><p>A little snapshot of what’s in your kitchen</p></div>
                    <button className="text-button" onClick={() => { setView('Pantry'); setCategoryFilter('All items') }}>View all <Icon name="arrow" size={15} /></button>
                  </div>
                  <div className="inventory-toolbar">
                    <div className="filter-pills">
                      {['All items', 'Produce', 'Dairy', 'Pantry'].map((category) => <button key={category} className={`filter-pill ${categoryFilter === category ? 'selected' : ''}`} onClick={() => { setCategoryFilter(category); if (view === 'Home') setView('Pantry') }}>{category}</button>)}
                    </div>
                    <span className="item-total">{filteredItems.length} items</span>
                  </div>
                  <ItemTable items={filteredItems.slice(0, view === 'Home' ? 5 : undefined)} onEdit={(item) => setModalItem(item)} onRemove={removeItem} />
                  {filteredItems.length === 0 && <div className="empty-state"><span>🔎</span><strong>No pantry items found</strong><p>Try a different search or category.</p></div>}
                </section>

                <aside className="right-rail">
                  <section className="panel attention-panel">
                    <div className="panel-heading compact-heading"><div><h2>A little attention</h2><p>Freshness is a team effort</p></div><span className="round-count">{expiringItems.length}</span></div>
                    {expiringItems.length ? <div className="attention-list">{expiringItems.slice(0, 3).map((item) => <div className="attention-item" key={item.id}>
                      <span className={`food-thumb ${item.color}`}><img src={item.image} alt="" /></span><div className="attention-copy"><strong>{item.name}</strong><span>{getItemStatus(item).label === 'Expired' ? 'Past its best' : `Best by ${formatDate(item.expiresOn)}`}</span></div><button className="mini-arrow" aria-label={`Add ${item.name} to shopping list`} onClick={() => addToShopping(item.name)}><Icon name="arrow" size={15} /></button>
                    </div>)}</div> : <div className="all-good"><span>🌿</span><strong>All fresh over here!</strong><p>We’ll let you know when something needs using.</p></div>}
                    <button className="panel-footer-link" onClick={() => setView('Pantry')}>See freshness details <Icon name="arrow" size={14} /></button>
                  </section>

                  <section className="meal-card">
                    <div className="meal-card-top"><span className="meal-tag">TONIGHT’S IDEA</span><img className="meal-photo" src="/images/tomato-pasta.jpg" alt="Tomato and greens pasta" /></div>
                    <h3>Tomato & spinach<br />one-pot pasta</h3>
                    <p>A cozy little dinner with ingredients you already have.</p>
                    <div className="meal-card-bottom"><span><Icon name="clock" size={14} /> 25 min</span><button aria-label="See recipes" onClick={() => setView('Recipes')}><Icon name="arrow" size={16} /></button></div>
                  </section>

                  <section className="shopping-preview">
                    <div className="shopping-preview-head"><span className="shopping-bag"><Icon name="cart" size={17} /></span><div><strong>Next grocery run</strong><span>{shoppingItems.length} things on your list</span></div><button className="mini-arrow" aria-label="Open shopping list" onClick={() => setView('Shopping list')}><Icon name="arrow" size={15} /></button></div>
                    <div className="shopping-chips">{shoppingItems.slice(0, 3).map((name) => <span key={name}>{name}</span>)}</div>
                  </section>
                </aside>
              </div>
            </>
          )}

          {view === 'Recipes' && <RecipeView items={items} onAddIngredient={addToShopping} />}
          {view === 'Meal planner' && <MealPlanner onBrowseRecipes={() => setView('Recipes')} />}
          {view === 'Shopping list' && <ShoppingList items={shoppingItems} checked={checkedItems} onSubmit={handleShoppingSubmit} newItem={newShoppingItem} setNewItem={setNewShoppingItem} onToggle={(name) => setCheckedItems((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])} onRemove={(name) => { setShoppingItems((current) => current.filter((item) => item !== name)); setCheckedItems((current) => current.filter((item) => item !== name)) }} onClear={() => { setShoppingItems((current) => current.filter((item) => !checkedItems.includes(item))); setCheckedItems([]) }} />}
        </div>
      </main>

      {modalItem !== undefined && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalItem(undefined) }}>
        <form className="item-modal" onSubmit={saveItem}>
          <div className="modal-heading"><div><span className="eyebrow">YOUR KITCHEN</span><h2>{modalItem ? 'Edit pantry item' : 'Add to your pantry'}</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={() => setModalItem(undefined)}><Icon name="close" /></button></div>
          <label className="form-field"><span>Item name</span><input name="name" required autoFocus placeholder="e.g. Fresh basil" defaultValue={modalItem?.name} /></label>
          <div className="form-row">
            <label className="form-field"><span>Category</span><select name="category" defaultValue={modalItem?.category ?? 'Produce'}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="form-field"><span>Quantity</span><input name="quantity" type="number" min="0" step="any" required defaultValue={modalItem?.quantity ?? 1} /></label>
          </div>
          <div className="form-row">
            <label className="form-field"><span>Unit</span><input name="unit" placeholder="pcs, g, L..." defaultValue={modalItem?.unit ?? 'pcs'} /></label>
            <label className="form-field"><span>Low-stock alert at</span><input name="lowAt" type="number" min="0" step="any" defaultValue={modalItem?.lowAt ?? 1} /></label>
          </div>
          <label className="form-field"><span>Best before</span><input name="expiresOn" type="date" defaultValue={modalItem?.expiresOn} /></label>
          <div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => setModalItem(undefined)}>Cancel</button><button type="submit" className="button button-primary"><Icon name="plus" size={17} />{modalItem ? 'Save changes' : 'Add item'}</button></div>
        </form>
      </div>}
      {toast && <div className="toast"><span><Icon name="check" size={16} /></span>{toast}</div>}
    </div>
  )
}

function ItemTable({ items, onEdit, onRemove }: { items: PantryItem[]; onEdit: (item: PantryItem) => void; onRemove: (item: PantryItem) => void }) {
  return <div className="table-scroll"><table className="inventory-table">
    <thead><tr><th>ITEM</th><th>CATEGORY</th><th>QUANTITY</th><th>BEST BEFORE</th><th>STATUS</th><th><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{items.map((item) => {
      const status = getItemStatus(item)
      return <tr key={item.id}>
        <td><div className="item-name-cell"><span className={`food-thumb ${item.color}`}><img src={item.image} alt="" loading="lazy" /></span><strong>{item.name}</strong></div></td>
        <td><span className="category-label"><span className={`category-dot dot-${item.category === 'Produce' ? 'green' : item.category === 'Dairy' ? 'blue' : item.category === 'Bakery' ? 'orange' : 'purple'}`} />{item.category}</span></td>
        <td><span className="quantity-value">{item.quantity}<small> {item.unit}</small></span></td>
        <td><span className="date-value">{formatDate(item.expiresOn)}</span></td>
        <td><span className={`status-badge ${status.className}`}><span />{status.label}</span></td>
        <td><div className="row-actions"><button aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)}><Icon name="edit" size={15} /></button><button aria-label={`Remove ${item.name}`} onClick={() => onRemove(item)}><Icon name="trash" size={15} /></button></div></td>
      </tr>
    })}</tbody>
  </table></div>
}

function RecipeView({ items, onAddIngredient }: { items: PantryItem[]; onAddIngredient: (name: string) => void }) {
  const [activeFilter, setActiveFilter] = useState('All recipes')
  const availableRecipes = recipes.filter((recipe) => activeFilter === 'All recipes' || recipe.category === activeFilter)
  return <>
    <div className="section-intro"><div><span className="eyebrow">A LITTLE INSPIRATION</span><h2>Made for what you have</h2><p>Recipes that make the most of the good things in your kitchen.</p></div><div className="recipe-match"><Icon name="sparkle" size={18} /><span><strong>{recipes.filter((recipe) => recipe.ingredients.every((ingredient) => items.some((item) => item.name === ingredient && item.quantity > 0))).length} recipes</strong> match your pantry</span></div></div>
    <div className="filter-pills recipe-filters">{['All recipes', 'Breakfast', 'Dinner'].map((filter) => <button key={filter} className={`filter-pill ${activeFilter === filter ? 'selected' : ''}`} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div>
    <div className="recipe-grid">{availableRecipes.map((recipe) => {
      const missing = recipe.ingredients.filter((ingredient) => !items.some((item) => item.name === ingredient && item.quantity > 0))
      return <article className="recipe-card" key={recipe.name}><div className={`recipe-art ${recipe.color}`}><img src={recipe.image} alt={recipe.name} loading="lazy" /><span className="recipe-time"><Icon name="clock" size={13} />{recipe.time} min</span></div><div className="recipe-card-body"><span className="recipe-category">{recipe.category}</span><h3>{recipe.name}</h3><p>{recipe.description}</p><div className="recipe-ingredients">{recipe.ingredients.map((ingredient) => <span className={items.some((item) => item.name === ingredient) ? 'ingredient-have' : 'ingredient-missing'} key={ingredient}>{ingredient}</span>)}</div><div className="recipe-card-footer"><span>{missing.length ? `${missing.length} ingredient${missing.length > 1 ? 's' : ''} to get` : 'You have everything!'}</span>{missing.length > 0 && <button className="text-button" onClick={() => missing.forEach(onAddIngredient)}>Add missing <Icon name="arrow" size={14} /></button>}</div></div></article>
    })}</div>
  </>
}

function MealPlanner({ onBrowseRecipes }: { onBrowseRecipes: () => void }) {
  const days = [
    { day: 'MON', date: '22', meals: ['Mushroom & herb omelette', 'Roasted veggie grain bowl'] },
    { day: 'TUE', date: '23', meals: ['Avocado toast', 'Tomato & spinach pasta'] },
    { day: 'WED', date: '24', meals: ['Greek yogurt & honey', 'Sheet-pan lemon chicken'] },
    { day: 'THU', date: '25', meals: ['Sunday morning oats', 'Tomato & spinach one-pot pasta'] },
    { day: 'FRI', date: '26', meals: ['Spinach & feta eggs', 'Something delicious'] },
  ]
  return <><div className="planner-toolbar"><div><span className="eyebrow">WEEK AT A GLANCE</span><h2>December 22 – 28</h2></div><button className="button button-secondary"><Icon name="calendar" size={17} /> This week <Icon name="chevron" size={15} /></button></div><div className="planner-grid">{days.map((day) => <section key={day.date} className={`day-column ${day.date === '25' ? 'today' : ''}`}><div className="day-heading"><span>{day.day}</span><strong>{day.date}</strong>{day.date === '25' && <small>Today</small>}</div><div className="day-meals"><div className="meal-slot"><span>BREAKFAST</span><p>{day.meals[0]}</p><Icon name="check" size={15} /></div><div className="meal-slot"><span>DINNER</span><p>{day.meals[1]}</p><Icon name="check" size={15} /></div><button className="add-meal" onClick={onBrowseRecipes}><Icon name="plus" size={15} /> Add a meal</button></div></section>)}</div><section className="planner-note"><div className="tip-icon"><Icon name="sparkle" size={18} /></div><p><strong>A gentle reminder</strong><br />Your plan is a guide, not a rule. Swap things around whenever the week has other ideas.</p></section></>
}

function ShoppingList({ items, checked, onSubmit, newItem, setNewItem, onToggle, onRemove, onClear }: { items: string[]; checked: string[]; onSubmit: (event: FormEvent<HTMLFormElement>) => void; newItem: string; setNewItem: (value: string) => void; onToggle: (name: string) => void; onRemove: (name: string) => void; onClear: () => void }) {
  return <div className="shopping-layout"><section className="panel shopping-list-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR NEXT SHOP</span><h2>Shopping list</h2><p>{items.length - checked.length} things left to pick up</p></div><button className="text-button" onClick={onClear}>Clear checked</button></div><form className="shopping-add-form" onSubmit={onSubmit}><Icon name="plus" size={18} /><input id="shopping-input" value={newItem} onChange={(event) => setNewItem(event.target.value)} placeholder="Add something to your list..." aria-label="New shopping list item" /><button type="submit" className="button button-primary">Add item</button></form>{items.length ? <div className="shopping-items">{items.map((name) => <div className={`shopping-row ${checked.includes(name) ? 'is-checked' : ''}`} key={name}><button className="check-box" aria-label={`${checked.includes(name) ? 'Uncheck' : 'Check'} ${name}`} onClick={() => onToggle(name)}>{checked.includes(name) && <Icon name="check" size={14} />}</button><span>{name}</span><button className="row-remove" aria-label={`Remove ${name}`} onClick={() => onRemove(name)}><Icon name="close" size={16} /></button></div>)}</div> : <div className="empty-state"><span>🧺</span><strong>Your list is all clear</strong><p>Add a few things for your next grocery run.</p></div>}</section><aside className="shopping-side"><div className="shopping-side-art">🛍️</div><span className="eyebrow">A THOUGHTFUL SHOP</span><h3>Only what you need.<br />Nothing you don’t.</h3><p>Your pantry and shopping list are always in sync right here in your browser.</p><div className="shopping-side-stat"><span>On your list</span><strong>{items.length} items</strong></div><div className="shopping-side-stat"><span>Picked up</span><strong>{checked.length} items</strong></div></aside></div>
}

export default App
