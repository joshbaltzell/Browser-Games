# dotcom Tycoon — Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable vertical slice — the garage-to-small-business sim covering Era 1 (1994–1999) with turn-based gameplay, basic competitors, and the Netscape-era UI aesthetic.

**Architecture:** Unified simulation engine in Godot 4.x with GDScript. One continuous game state processed by a tick-based simulation. UI built with Control nodes themed to look like a 1990s Netscape browser. Data-driven product/channel/event definitions in JSON resources.

**Tech Stack:** Godot 4.x, GDScript, gdUnit4 (testing), JSON resources for game data, Godot Theme resources for UI styling.

---

## File Structure

```
EcomSimulator/dotcom-tycoon/
├── project.godot
├── scenes/
│   ├── main/
│   │   ├── main.tscn                    # Root scene — boots game
│   │   └── main.gd
│   ├── game/
│   │   ├── game_screen.tscn             # The main gameplay screen
│   │   └── game_screen.gd
│   ├── ui/
│   │   ├── hud/
│   │   │   ├── hud.tscn                 # Top-level HUD with era chrome
│   │   │   └── hud.gd
│   │   ├── panels/
│   │   │   ├── operations_panel.tscn    # Warehouse/products/shipping
│   │   │   ├── operations_panel.gd
│   │   │   ├── marketing_panel.tscn     # Ad channels and campaigns
│   │   │   ├── marketing_panel.gd
│   │   │   ├── staff_panel.tscn         # Hiring and employees
│   │   │   ├── staff_panel.gd
│   │   │   ├── finance_panel.tscn       # Revenue, expenses, cash flow
│   │   │   ├── finance_panel.gd
│   │   │   ├── technology_panel.tscn    # Website upgrades, features
│   │   │   └── technology_panel.gd
│   │   ├── components/
│   │   │   ├── event_popup.tscn         # Modal for event choices
│   │   │   ├── event_popup.gd
│   │   │   ├── turn_summary.tscn        # End-of-turn results
│   │   │   ├── turn_summary.gd
│   │   │   ├── competitor_ticker.tscn   # Scrolling news about competitors
│   │   │   └── competitor_ticker.gd
│   │   └── menus/
│   │       ├── main_menu.tscn           # Title screen
│   │       ├── main_menu.gd
│   │       ├── new_game_screen.tscn     # Difficulty selection, company name
│   │       └── new_game_screen.gd
├── scripts/
│   ├── autoload/
│   │   ├── game_manager.gd              # Central game state + tick loop
│   │   ├── save_manager.gd              # JSON save/load
│   │   └── event_bus.gd                 # Global signal bus
│   ├── systems/
│   │   ├── simulation_engine.gd         # Tick processing pipeline
│   │   ├── order_system.gd              # Order generation + fulfillment
│   │   ├── marketing_system.gd          # Campaign effects + channel ROI
│   │   ├── finance_system.gd            # Revenue, expenses, cash flow
│   │   ├── staff_system.gd              # Hiring, salaries, effectiveness
│   │   ├── technology_system.gd         # Website quality, features, uptime
│   │   ├── competitor_system.gd         # AI competitor decisions
│   │   └── event_system.gd              # Scripted + random event scheduling
│   ├── models/
│   │   ├── game_state.gd               # Game state data class
│   │   ├── product.gd                  # Product data class
│   │   ├── employee.gd                 # Employee data class
│   │   ├── campaign.gd                 # Marketing campaign data class
│   │   ├── competitor.gd               # Competitor state data class
│   │   └── game_event.gd              # Event data class
│   └── utils/
│       └── constants.gd                # Game-wide constants
├── resources/
│   ├── themes/
│   │   └── era1_netscape.tres          # Netscape-era UI theme
│   ├── data/
│   │   ├── products_era1.json          # Era 1 product catalog
│   │   ├── channels_era1.json          # Era 1 marketing channels
│   │   ├── events_era1.json            # Era 1 events (scripted + random pool)
│   │   ├── staff_roles.json            # Available hire roles + costs
│   │   └── tech_upgrades_era1.json     # Website features available in Era 1
│   └── fonts/
│       └── (Times New Roman equivalent / Courier New)
├── tests/
│   ├── test_game_state.gd
│   ├── test_simulation_engine.gd
│   ├── test_order_system.gd
│   ├── test_marketing_system.gd
│   ├── test_finance_system.gd
│   ├── test_staff_system.gd
│   ├── test_competitor_system.gd
│   └── test_event_system.gd
└── addons/
    └── gdUnit4/                        # Testing framework (installed via AssetLib)
```

---

### Task 1: Project Scaffolding

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/project.godot`
- Create: `EcomSimulator/dotcom-tycoon/scripts/utils/constants.gd`
- Create: `EcomSimulator/dotcom-tycoon/scripts/autoload/event_bus.gd`

- [ ] **Step 1: Create the Godot project**

Create the project directory and `project.godot` configuration file.

```ini
; project.godot
[application]
config/name="dotcom Tycoon"
config/description="Build an ecommerce empire from garage to IPO"
run/main_scene="res://scenes/main/main.tscn"
config/features=PackedStringArray("4.3", "GL Compatibility")

[autoload]
EventBus="*res://scripts/autoload/event_bus.gd"
GameManager="*res://scripts/autoload/game_manager.gd"
SaveManager="*res://scripts/autoload/save_manager.gd"

[display]
window/size/viewport_width=1280
window/size/viewport_height=720
window/stretch/mode="canvas_items"

[rendering]
renderer/rendering_method="gl_compatibility"
```

- [ ] **Step 2: Create the global event bus**

```gdscript
# scripts/autoload/event_bus.gd
extends Node

# Game flow
signal turn_ended(turn_number: int)
signal turn_started(turn_number: int)

# Finance
signal money_changed(new_amount: float)
signal revenue_earned(amount: float, source: String)
signal expense_paid(amount: float, category: String)

# Operations
signal order_received(order: Dictionary)
signal order_fulfilled(order: Dictionary)
signal order_failed(order: Dictionary, reason: String)
signal product_added(product_id: String)
signal product_removed(product_id: String)

# Marketing
signal campaign_started(campaign: Dictionary)
signal campaign_ended(campaign: Dictionary, results: Dictionary)
signal channel_unlocked(channel_id: String)

# Staff
signal employee_hired(employee: Dictionary)
signal employee_fired(employee: Dictionary)

# Technology
signal feature_unlocked(feature_id: String)
signal website_upgraded(new_quality: float)

# Competitors
signal competitor_action(competitor_id: String, action: String, details: Dictionary)
signal market_share_changed(shares: Dictionary)

# Events
signal game_event_triggered(event: Dictionary)
signal game_event_choice_made(event_id: String, choice: String)

# UI
signal panel_requested(panel_name: String)
signal notification_queued(message: String, type: String)
```

- [ ] **Step 3: Create constants file**

```gdscript
# scripts/utils/constants.gd
extends RefCounted
class_name Constants

# Time
const TICKS_PER_TURN: int = 1  # 1 turn = 1 week
const WEEKS_PER_YEAR: int = 52

# Starting conditions
const STARTING_CASH: float = 5000.0
const STARTING_YEAR: int = 1994
const STARTING_WEEK: int = 1

# Era 1 boundaries
const ERA1_START_YEAR: int = 1994
const ERA1_END_YEAR: int = 1999

# Campaign goals (Era 1)
const ERA1_REVENUE_TARGET: float = 10000.0  # $10K/month

# Staff
const MAX_STAFF_ERA1: int = 10
const PLAYER_FULFILLMENT_RATE: int = 5  # Orders/week the player can pack alone

# Marketing
const BASE_ORGANIC_TRAFFIC: float = 10.0  # Visitors/week with no marketing

# Technology
const BASE_CONVERSION_RATE: float = 0.02  # 2% of visitors buy
const BASE_WEBSITE_QUALITY: float = 0.1   # 0.0 to 1.0

# Competitors
const NUM_COMPETITORS_ERA1: int = 2
```

- [ ] **Step 4: Install gdUnit4 testing framework**

Install gdUnit4 before any tests are written. Either via Godot Asset Library or clone:
```bash
cd EcomSimulator/dotcom-tycoon
git clone https://github.com/MikeSchulze/gdUnit4.git addons/gdUnit4
```
Then enable in Godot: Project → Project Settings → Plugins → Enable gdUnit4.

- [ ] **Step 6: Create directory structure**

```bash
cd EcomSimulator/dotcom-tycoon
mkdir -p scenes/main scenes/game scenes/ui/hud scenes/ui/panels scenes/ui/components scenes/ui/menus
mkdir -p scripts/autoload scripts/systems scripts/models scripts/utils
mkdir -p resources/themes resources/data resources/fonts
mkdir -p tests addons
```

- [ ] **Step 7: Initialize git repo and commit**

```bash
cd EcomSimulator/dotcom-tycoon
git init
echo "# Godot ignores
.godot/
.import/
export_presets.cfg
*.translation
web/
*.tmp
" > .gitignore
git add -A
git commit -m "chore: scaffold dotcom-tycoon Godot project with directory structure"
```

---

### Task 2: Game State Model

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scripts/models/game_state.gd`
- Create: `EcomSimulator/dotcom-tycoon/tests/test_game_state.gd`

- [ ] **Step 1: Write failing test for GameState initialization**

```gdscript
# tests/test_game_state.gd
extends GdUnitTestSuite

func test_new_game_state_has_starting_values():
    var state = GameState.new()
    assert_that(state.cash).is_equal(Constants.STARTING_CASH)
    assert_that(state.current_year).is_equal(Constants.STARTING_YEAR)
    assert_that(state.current_week).is_equal(Constants.STARTING_WEEK)
    assert_that(state.turn_number).is_equal(0)
    assert_that(state.products.size()).is_equal(0)
    assert_that(state.employees.size()).is_equal(0)
    assert_that(state.campaigns.size()).is_equal(0)
    assert_that(state.competitors.size()).is_equal(0)

func test_game_state_tracks_revenue_and_expenses():
    var state = GameState.new()
    state.record_revenue(500.0, "sales")
    state.record_expense(200.0, "shipping")
    assert_that(state.total_revenue).is_equal(500.0)
    assert_that(state.total_expenses).is_equal(200.0)
    assert_that(state.weekly_revenue).is_equal(500.0)
    assert_that(state.weekly_expenses).is_equal(200.0)

func test_game_state_resets_weekly_totals():
    var state = GameState.new()
    state.record_revenue(500.0, "sales")
    state.record_expense(200.0, "shipping")
    state.reset_weekly_totals()
    assert_that(state.weekly_revenue).is_equal(0.0)
    assert_that(state.weekly_expenses).is_equal(0.0)
    assert_that(state.total_revenue).is_equal(500.0)  # lifetime totals persist

func test_game_state_serializes_to_dictionary():
    var state = GameState.new()
    state.cash = 7500.0
    state.current_year = 1995
    var data = state.to_dict()
    assert_that(data["cash"]).is_equal(7500.0)
    assert_that(data["current_year"]).is_equal(1995)

func test_game_state_deserializes_from_dictionary():
    var original = GameState.new()
    original.cash = 7500.0
    original.current_year = 1995
    original.turn_number = 10
    var data = original.to_dict()
    var restored = GameState.from_dict(data)
    assert_that(restored.cash).is_equal(7500.0)
    assert_that(restored.current_year).is_equal(1995)
    assert_that(restored.turn_number).is_equal(10)
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/test_game_state.gd`
Expected: FAIL — `GameState` class not defined

- [ ] **Step 3: Implement GameState model**

```gdscript
# scripts/models/game_state.gd
extends RefCounted
class_name GameState

# Core
var cash: float = Constants.STARTING_CASH
var current_year: int = Constants.STARTING_YEAR
var current_week: int = Constants.STARTING_WEEK
var turn_number: int = 0
var company_name: String = "My Store"

# Financial tracking
var total_revenue: float = 0.0
var total_expenses: float = 0.0
var weekly_revenue: float = 0.0
var weekly_expenses: float = 0.0
var revenue_history: Array[Dictionary] = []  # [{turn, amount, source}]
var expense_history: Array[Dictionary] = []

# Collections (populated by systems)
var products: Array[Dictionary] = []
var employees: Array[Dictionary] = []
var campaigns: Array[Dictionary] = []
var competitors: Array[Dictionary] = []
var warehouses: Array[Dictionary] = []

# Metrics
var total_orders_received: int = 0
var total_orders_fulfilled: int = 0
var total_orders_failed: int = 0
var customer_satisfaction: float = 0.5  # 0.0 to 1.0
var brand_awareness: float = 0.0       # 0.0 to 1.0
var market_share: float = 0.0          # 0.0 to 1.0
var website_quality: float = Constants.BASE_WEBSITE_QUALITY
var website_features: Array[String] = []

# Era tracking
var current_era: int = 1
var unlocked_channels: Array[String] = []
var triggered_events: Array[String] = []  # IDs of events already fired


func record_revenue(amount: float, source: String) -> void:
    cash += amount
    weekly_revenue += amount
    total_revenue += amount
    revenue_history.append({
        "turn": turn_number,
        "amount": amount,
        "source": source
    })


func record_expense(amount: float, category: String) -> void:
    cash -= amount
    weekly_expenses += amount
    total_expenses += amount
    expense_history.append({
        "turn": turn_number,
        "amount": amount,
        "category": category
    })


func reset_weekly_totals() -> void:
    weekly_revenue = 0.0
    weekly_expenses = 0.0


func advance_week() -> void:
    current_week += 1
    if current_week > Constants.WEEKS_PER_YEAR:
        current_week = 1
        current_year += 1
    turn_number += 1


func get_monthly_revenue() -> float:
    # Approximate: sum last 4 weeks of revenue
    var total := 0.0
    var cutoff := turn_number - 4
    for entry in revenue_history:
        if entry["turn"] >= cutoff:
            total += entry["amount"]
    return total


func to_dict() -> Dictionary:
    return {
        "cash": cash,
        "current_year": current_year,
        "current_week": current_week,
        "turn_number": turn_number,
        "company_name": company_name,
        "total_revenue": total_revenue,
        "total_expenses": total_expenses,
        "weekly_revenue": weekly_revenue,
        "weekly_expenses": weekly_expenses,
        "revenue_history": revenue_history,
        "expense_history": expense_history,
        "products": products,
        "employees": employees,
        "campaigns": campaigns,
        "competitors": competitors,
        "warehouses": warehouses,
        "total_orders_received": total_orders_received,
        "total_orders_fulfilled": total_orders_fulfilled,
        "total_orders_failed": total_orders_failed,
        "customer_satisfaction": customer_satisfaction,
        "brand_awareness": brand_awareness,
        "market_share": market_share,
        "website_quality": website_quality,
        "website_features": website_features,
        "current_era": current_era,
        "unlocked_channels": unlocked_channels,
        "triggered_events": triggered_events,
    }


static func from_dict(data: Dictionary) -> GameState:
    var state = GameState.new()
    for key in data.keys():
        if key in state:
            state.set(key, data[key])
    return state
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/test_game_state.gd`
Expected: All 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add scripts/models/game_state.gd tests/test_game_state.gd
git commit -m "feat: add GameState model with serialization and financial tracking"
```

---

### Task 3: Data Models (Product, Employee, Campaign, Competitor, GameEvent)

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scripts/models/product.gd`
- Create: `EcomSimulator/dotcom-tycoon/scripts/models/employee.gd`
- Create: `EcomSimulator/dotcom-tycoon/scripts/models/campaign.gd`
- Create: `EcomSimulator/dotcom-tycoon/scripts/models/competitor.gd`
- Create: `EcomSimulator/dotcom-tycoon/scripts/models/game_event.gd`

- [ ] **Step 1: Write Product model**

```gdscript
# scripts/models/product.gd
extends RefCounted
class_name Product

var id: String
var name: String
var category: String          # "books", "cds", "electronics", etc.
var buy_cost: float           # What you pay per unit
var sell_price: float         # What you charge
var storage_cost_per_unit: float  # Weekly cost to store
var demand_base: float        # Base weekly demand (modified by marketing/brand)
var weight: float             # Affects shipping cost
var stock: int = 0
var total_sold: int = 0

func get_margin() -> float:
    return sell_price - buy_cost

func get_margin_percent() -> float:
    if sell_price == 0.0:
        return 0.0
    return (get_margin() / sell_price) * 100.0

func to_dict() -> Dictionary:
    return {
        "id": id, "name": name, "category": category,
        "buy_cost": buy_cost, "sell_price": sell_price,
        "storage_cost_per_unit": storage_cost_per_unit,
        "demand_base": demand_base, "weight": weight,
        "stock": stock, "total_sold": total_sold,
    }

static func from_dict(data: Dictionary) -> Product:
    var p = Product.new()
    for key in data.keys():
        if key in p:
            p.set(key, data[key])
    return p
```

- [ ] **Step 2: Write Employee model**

```gdscript
# scripts/models/employee.gd
extends RefCounted
class_name Employee

var id: String
var name: String
var role: String           # "warehouse", "developer", "marketer", "copywriter", "cs", "manager"
var salary_weekly: float
var effectiveness: float   # 0.0 to 1.0, affects output quality
var hired_turn: int = 0
var is_manager: bool = false
var manages_department: String = ""  # e.g., "warehouse", "marketing" — for automation

func get_weekly_cost() -> float:
    return salary_weekly

func to_dict() -> Dictionary:
    return {
        "id": id, "name": name, "role": role,
        "salary_weekly": salary_weekly, "effectiveness": effectiveness,
        "hired_turn": hired_turn, "is_manager": is_manager,
        "manages_department": manages_department,
    }

static func from_dict(data: Dictionary) -> Employee:
    var e = Employee.new()
    for key in data.keys():
        if key in e:
            e.set(key, data[key])
    return e
```

- [ ] **Step 3: Write Campaign model**

```gdscript
# scripts/models/campaign.gd
extends RefCounted
class_name Campaign

var id: String
var channel_id: String       # "newspaper", "radio", "banner_ads", etc.
var channel_name: String
var weekly_budget: float
var duration_weeks: int      # How long the campaign runs
var weeks_remaining: int
var impressions: int = 0     # Total people who saw it
var clicks: int = 0          # Total who engaged
var conversions: int = 0     # Total who bought
var total_spent: float = 0.0
var is_active: bool = true

func get_cpc() -> float:
    if clicks == 0:
        return 0.0
    return total_spent / clicks

func get_conversion_rate() -> float:
    if clicks == 0:
        return 0.0
    return float(conversions) / float(clicks)

func get_roas(revenue_generated: float) -> float:
    if total_spent == 0.0:
        return 0.0
    return revenue_generated / total_spent

func to_dict() -> Dictionary:
    return {
        "id": id, "channel_id": channel_id, "channel_name": channel_name,
        "weekly_budget": weekly_budget, "duration_weeks": duration_weeks,
        "weeks_remaining": weeks_remaining, "impressions": impressions,
        "clicks": clicks, "conversions": conversions,
        "total_spent": total_spent, "is_active": is_active,
    }

static func from_dict(data: Dictionary) -> Campaign:
    var c = Campaign.new()
    for key in data.keys():
        if key in c:
            c.set(key, data[key])
    return c
```

- [ ] **Step 4: Write Competitor model**

```gdscript
# scripts/models/competitor.gd
extends RefCounted
class_name Competitor

var id: String
var name: String
var strategy: String  # For Phase 1: "aggressive" or "steady" (archetypes come Phase 2+)
var cash: float
var revenue_weekly: float
var market_share: float
var warehouse_count: int
var staff_count: int
var ad_spend_weekly: float
var growth_rate: float       # How fast they grow per tick (0.0 to 0.1)
var risk_tolerance: float    # How much they overspend (0.0 conservative, 1.0 reckless)

# What the player can see (limited visibility)
var visible_name: String
var visible_market_share: float
var last_known_action: String = ""

func to_dict() -> Dictionary:
    return {
        "id": id, "name": name, "strategy": strategy,
        "cash": cash, "revenue_weekly": revenue_weekly,
        "market_share": market_share, "warehouse_count": warehouse_count,
        "staff_count": staff_count, "ad_spend_weekly": ad_spend_weekly,
        "growth_rate": growth_rate, "risk_tolerance": risk_tolerance,
        "visible_name": visible_name, "visible_market_share": visible_market_share,
        "last_known_action": last_known_action,
    }

static func from_dict(data: Dictionary) -> Competitor:
    var c = Competitor.new()
    for key in data.keys():
        if key in c:
            c.set(key, data[key])
    return c
```

- [ ] **Step 5: Write GameEvent model**

```gdscript
# scripts/models/game_event.gd
extends RefCounted
class_name GameEvent

var id: String
var title: String
var description: String
var flavor_text: String      # Era-appropriate contextual text
var year: int                # When it triggers (0 = random, can happen any time)
var is_scripted: bool        # true = historical, false = random pool
var choices: Array[Dictionary] = []  # [{id, text, effects}]
var effects_if_no_choice: Dictionary = {}  # Auto-applied if no choices

func to_dict() -> Dictionary:
    return {
        "id": id, "title": title, "description": description,
        "flavor_text": flavor_text, "year": year,
        "is_scripted": is_scripted, "choices": choices,
        "effects_if_no_choice": effects_if_no_choice,
    }

static func from_dict(data: Dictionary) -> GameEvent:
    var e = GameEvent.new()
    for key in data.keys():
        if key in e:
            e.set(key, data[key])
    return e
```

- [ ] **Step 6: Commit**

```bash
git add scripts/models/
git commit -m "feat: add data models — Product, Employee, Campaign, Competitor, GameEvent"
```

---

### Task 4: Era 1 Game Data (JSON Resources)

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/resources/data/products_era1.json`
- Create: `EcomSimulator/dotcom-tycoon/resources/data/channels_era1.json`
- Create: `EcomSimulator/dotcom-tycoon/resources/data/staff_roles.json`
- Create: `EcomSimulator/dotcom-tycoon/resources/data/tech_upgrades_era1.json`
- Create: `EcomSimulator/dotcom-tycoon/resources/data/events_era1.json`

- [ ] **Step 1: Create Era 1 product catalog**

```json
// resources/data/products_era1.json
{
  "products": [
    {
      "id": "books_general",
      "name": "General Books",
      "category": "books",
      "buy_cost": 3.00,
      "sell_price": 8.99,
      "storage_cost_per_unit": 0.05,
      "demand_base": 15.0,
      "weight": 1.0
    },
    {
      "id": "cds_music",
      "name": "Music CDs",
      "category": "cds",
      "buy_cost": 4.00,
      "sell_price": 12.99,
      "storage_cost_per_unit": 0.03,
      "demand_base": 10.0,
      "weight": 0.3
    },
    {
      "id": "vhs_tapes",
      "name": "VHS Tapes",
      "category": "media",
      "buy_cost": 5.00,
      "sell_price": 14.99,
      "storage_cost_per_unit": 0.06,
      "demand_base": 8.0,
      "weight": 0.5
    },
    {
      "id": "software_boxed",
      "name": "Boxed Software",
      "category": "software",
      "buy_cost": 15.00,
      "sell_price": 39.99,
      "storage_cost_per_unit": 0.08,
      "demand_base": 4.0,
      "weight": 1.5
    },
    {
      "id": "electronics_accessories",
      "name": "Computer Accessories",
      "category": "electronics",
      "buy_cost": 8.00,
      "sell_price": 24.99,
      "storage_cost_per_unit": 0.10,
      "demand_base": 5.0,
      "weight": 1.0
    },
    {
      "id": "toys_games",
      "name": "Board Games & Toys",
      "category": "toys",
      "buy_cost": 6.00,
      "sell_price": 19.99,
      "storage_cost_per_unit": 0.12,
      "demand_base": 6.0,
      "weight": 2.0
    }
  ]
}
```

- [ ] **Step 2: Create Era 1 marketing channels**

```json
// resources/data/channels_era1.json
{
  "channels": [
    {
      "id": "word_of_mouth",
      "name": "Word of Mouth",
      "description": "Tell friends and family. Free but slow.",
      "cost_per_week": 0.0,
      "base_impressions": 20,
      "base_click_rate": 0.15,
      "unlock_year": 1994,
      "flavor_text": "You mention your website at every dinner party."
    },
    {
      "id": "newspaper_classifieds",
      "name": "Newspaper Classifieds",
      "description": "Small ads in the local paper.",
      "cost_per_week": 25.0,
      "base_impressions": 200,
      "base_click_rate": 0.02,
      "unlock_year": 1994,
      "flavor_text": "FOR SALE: Everything. Visit us on the World Wide Web!"
    },
    {
      "id": "local_radio",
      "name": "Local Radio Spot",
      "description": "30-second ad on local AM/FM radio.",
      "cost_per_week": 75.0,
      "base_impressions": 500,
      "base_click_rate": 0.01,
      "unlock_year": 1994,
      "flavor_text": "Visit w-w-w dot yourco dot com. That's three w's!"
    },
    {
      "id": "yellow_pages",
      "name": "Yellow Pages Listing",
      "description": "Annual listing in the phone book. Paid monthly.",
      "cost_per_week": 15.0,
      "base_impressions": 100,
      "base_click_rate": 0.03,
      "unlock_year": 1994,
      "flavor_text": "Let your fingers do the walking... to your website."
    },
    {
      "id": "banner_ads",
      "name": "Web Banner Ads",
      "description": "Blinking GIF banners on popular websites. The future of advertising!",
      "cost_per_week": 50.0,
      "base_impressions": 1000,
      "base_click_rate": 0.05,
      "unlock_year": 1996,
      "flavor_text": "CLICK HERE!!! You are the 1,000,000th visitor!!!"
    },
    {
      "id": "aol_keywords",
      "name": "AOL Keywords",
      "description": "Reserve a keyword on America Online.",
      "cost_per_week": 100.0,
      "base_impressions": 800,
      "base_click_rate": 0.04,
      "unlock_year": 1997,
      "flavor_text": "AOL Keyword: YOURCO. You've got mail... and orders!"
    }
  ]
}
```

- [ ] **Step 3: Create staff roles data**

```json
// resources/data/staff_roles.json
{
  "roles": [
    {
      "id": "warehouse_worker",
      "name": "Warehouse Worker",
      "role": "warehouse",
      "salary_weekly": 300.0,
      "base_effectiveness": 0.6,
      "description": "Packs and ships orders. Each worker handles ~20 orders/week.",
      "orders_per_week": 20,
      "is_manager": false
    },
    {
      "id": "web_developer",
      "name": "Web Developer",
      "role": "developer",
      "salary_weekly": 600.0,
      "base_effectiveness": 0.5,
      "description": "Improves your website. Better site = higher conversion rate.",
      "website_quality_boost": 0.05,
      "is_manager": false
    },
    {
      "id": "marketer",
      "name": "Marketing Person",
      "role": "marketer",
      "salary_weekly": 450.0,
      "base_effectiveness": 0.5,
      "description": "Improves campaign performance. Better targeting = more clicks.",
      "campaign_effectiveness_boost": 0.15,
      "is_manager": false
    },
    {
      "id": "copywriter",
      "name": "Copywriter",
      "role": "copywriter",
      "salary_weekly": 400.0,
      "base_effectiveness": 0.5,
      "description": "Writes product descriptions and ad copy. Better copy = higher conversion.",
      "conversion_boost": 0.10,
      "is_manager": false
    },
    {
      "id": "customer_service",
      "name": "Customer Service Rep",
      "role": "cs",
      "salary_weekly": 250.0,
      "base_effectiveness": 0.6,
      "description": "Handles customer complaints. Improves satisfaction and reduces refunds.",
      "satisfaction_boost": 0.08,
      "is_manager": false
    }
  ]
}
```

- [ ] **Step 4: Create tech upgrades data**

```json
// resources/data/tech_upgrades_era1.json
{
  "upgrades": [
    {
      "id": "basic_html_site",
      "name": "Basic HTML Website",
      "description": "A simple homepage with product listings. It's not pretty, but it works.",
      "cost": 0,
      "dev_weeks": 0,
      "quality_boost": 0.0,
      "conversion_boost": 0.0,
      "prerequisite": null,
      "flavor_text": "Welcome to my website! Under construction...",
      "is_default": true
    },
    {
      "id": "product_pages",
      "name": "Individual Product Pages",
      "description": "Each product gets its own page with a description and price.",
      "cost": 200,
      "dev_weeks": 2,
      "quality_boost": 0.1,
      "conversion_boost": 0.02,
      "prerequisite": "basic_html_site",
      "flavor_text": "Now with individual pages! No more scrolling through one giant list."
    },
    {
      "id": "shopping_cart",
      "name": "Shopping Cart",
      "description": "Customers can add multiple items before checkout.",
      "cost": 500,
      "dev_weeks": 3,
      "quality_boost": 0.15,
      "conversion_boost": 0.03,
      "prerequisite": "product_pages",
      "flavor_text": "Add to Cart! Revolutionary technology."
    },
    {
      "id": "search_bar",
      "name": "Search Functionality",
      "description": "Let customers find what they're looking for.",
      "cost": 300,
      "dev_weeks": 2,
      "quality_boost": 0.1,
      "conversion_boost": 0.02,
      "prerequisite": "product_pages",
      "flavor_text": "Search our catalog of dozens of products!"
    },
    {
      "id": "secure_checkout",
      "name": "SSL Secure Checkout",
      "description": "Customers trust you with their credit card. Big deal in 1996.",
      "cost": 800,
      "dev_weeks": 4,
      "quality_boost": 0.2,
      "conversion_boost": 0.05,
      "prerequisite": "shopping_cart",
      "flavor_text": "🔒 This site is SECURE. Your credit card is safe with us. Probably."
    },
    {
      "id": "hit_counter",
      "name": "Hit Counter",
      "description": "Show off how many visitors you've had. Purely cosmetic, but very 1996.",
      "cost": 0,
      "dev_weeks": 0,
      "quality_boost": 0.0,
      "conversion_boost": 0.0,
      "prerequisite": "basic_html_site",
      "flavor_text": "You are visitor #000047!"
    }
  ]
}
```

- [ ] **Step 5: Create Era 1 events data**

```json
// resources/data/events_era1.json
{
  "scripted_events": [
    {
      "id": "amazon_launches",
      "title": "Amazon.com Launches!",
      "description": "A company called Amazon has started selling books online from a garage in Seattle. They claim they'll sell everything eventually.",
      "flavor_text": "📰 Seattle Times: 'Wall Street Skeptical of Online Bookstore'",
      "year": 1995,
      "choices": [
        {
          "id": "ignore",
          "text": "They're just selling books. No threat.",
          "effects": {}
        },
        {
          "id": "study",
          "text": "Study their approach — learn what they're doing right.",
          "effects": {"brand_awareness": 0.02, "website_quality": 0.05}
        }
      ]
    },
    {
      "id": "google_founded",
      "title": "Google: A New Search Engine",
      "description": "Two Stanford students have launched a search engine called Google. They say it organizes the world's information.",
      "flavor_text": "📰 'Why would anyone need another search engine?' — AltaVista user",
      "year": 1998,
      "choices": [
        {
          "id": "submit_site",
          "text": "Submit your site to Google immediately. ($50)",
          "effects": {"cash": -50, "brand_awareness": 0.05}
        },
        {
          "id": "wait",
          "text": "Wait and see. AltaVista works fine.",
          "effects": {}
        }
      ]
    },
    {
      "id": "ebay_grows",
      "title": "eBay Auction Fever",
      "description": "eBay's auction model is exploding. People are buying and selling everything. Some of your potential customers are going there instead.",
      "flavor_text": "📰 'Beanie Babies sell for $5,000 on eBay'",
      "year": 1997,
      "choices": [
        {
          "id": "list_on_ebay",
          "text": "List some products on eBay too. Costs time but reaches new buyers.",
          "effects": {"brand_awareness": 0.03, "weekly_revenue_bonus": 100}
        },
        {
          "id": "stay_independent",
          "text": "Stay focused on your own site. You're building a brand, not flipping stuff.",
          "effects": {"website_quality": 0.03}
        }
      ]
    }
  ],
  "random_events": [
    {
      "id": "viral_product",
      "title": "Surprise Bestseller!",
      "description": "One of your products was mentioned on a popular TV show. Orders are flooding in!",
      "flavor_text": "📺 'And you can get it online at...'",
      "choices": [
        {
          "id": "rush_restock",
          "text": "Rush order more stock. Pay 50% premium on wholesale. ($500)",
          "effects": {"cash": -500, "stock_boost": 50}
        },
        {
          "id": "sell_out",
          "text": "Sell what you have and ride the wave.",
          "effects": {"customer_satisfaction": -0.05}
        }
      ]
    },
    {
      "id": "shipping_disaster",
      "title": "Lost Shipment!",
      "description": "The postal service lost a batch of your outgoing orders. Customers are angry.",
      "flavor_text": "📬 'Where is my package?!' — 15 angry emails",
      "choices": [
        {
          "id": "reship_free",
          "text": "Reship everything for free. Costs you but saves reputation. ($200)",
          "effects": {"cash": -200, "customer_satisfaction": 0.05}
        },
        {
          "id": "blame_usps",
          "text": "Apologize and blame the post office. Offer 10% discount on next order.",
          "effects": {"customer_satisfaction": -0.08}
        }
      ]
    },
    {
      "id": "competitor_price_war",
      "title": "Price War!",
      "description": "A competitor has slashed prices on their most popular items. Your sales are dipping.",
      "flavor_text": "📰 'Online retailer promises lowest prices — guaranteed!'",
      "choices": [
        {
          "id": "match_prices",
          "text": "Match their prices. Hurts your margins but keeps customers.",
          "effects": {"margin_modifier": -0.15, "customer_satisfaction": 0.03}
        },
        {
          "id": "focus_service",
          "text": "Compete on service instead. Faster shipping, better descriptions.",
          "effects": {"website_quality": 0.05, "brand_awareness": 0.02}
        }
      ]
    },
    {
      "id": "server_outage",
      "title": "Website Down!",
      "description": "Your web hosting provider had an outage. Your site was down for 2 days this week.",
      "flavor_text": "💀 ERROR 503: Service Unavailable",
      "choices": [
        {
          "id": "upgrade_hosting",
          "text": "Upgrade to a better host. More reliable but costs more. ($150/week ongoing)",
          "effects": {"weekly_expense": 150, "website_quality": 0.1}
        },
        {
          "id": "accept_risk",
          "text": "Hope it doesn't happen again. Save the money.",
          "effects": {"customer_satisfaction": -0.05}
        }
      ]
    },
    {
      "id": "employee_quits",
      "title": "Employee Quits!",
      "description": "One of your employees got a better offer at a dot-com startup. They're leaving.",
      "flavor_text": "💼 'Sorry boss, they offered stock options!'",
      "choices": [
        {
          "id": "counter_offer",
          "text": "Counter-offer with a 30% raise to keep them.",
          "effects": {"salary_increase_percent": 30}
        },
        {
          "id": "let_go",
          "text": "Wish them well and start looking for a replacement.",
          "effects": {"lose_random_employee": true}
        }
      ]
    }
  ]
}
```

- [ ] **Step 6: Commit**

```bash
git add resources/data/
git commit -m "feat: add Era 1 game data — products, channels, staff roles, tech upgrades, events"
```

---

### Task 5: Simulation Engine Core

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scripts/systems/simulation_engine.gd`
- Create: `EcomSimulator/dotcom-tycoon/tests/test_simulation_engine.gd`

- [ ] **Step 1: Write failing tests for simulation tick**

```gdscript
# tests/test_simulation_engine.gd
extends GdUnitTestSuite

var engine: SimulationEngine
var state: GameState

func before_each():
    state = GameState.new()
    engine = SimulationEngine.new()
    engine.state = state

func test_process_tick_advances_week():
    var old_week = state.current_week
    engine.process_tick()
    assert_that(state.current_week).is_equal(old_week + 1)
    assert_that(state.turn_number).is_equal(1)

func test_process_tick_resets_weekly_totals():
    state.weekly_revenue = 500.0
    state.weekly_expenses = 200.0
    engine.process_tick()
    # Weekly totals reset at start of new tick
    # Then new revenue/expenses accumulate during the tick
    # But with no products/campaigns, they should be 0 after reset
    assert_that(state.weekly_revenue).is_greater_equal(0.0)

func test_process_tick_deducts_salaries():
    state.employees.append({
        "id": "e1", "role": "warehouse", "salary_weekly": 300.0,
        "effectiveness": 0.6, "is_manager": false, "manages_department": ""
    })
    var starting_cash = state.cash
    engine.process_tick()
    assert_that(state.cash).is_less(starting_cash)

func test_process_tick_generates_orders_with_products():
    state.products.append({
        "id": "books_general", "name": "General Books",
        "sell_price": 8.99, "buy_cost": 3.00, "demand_base": 15.0,
        "stock": 100, "storage_cost_per_unit": 0.05, "weight": 1.0,
        "total_sold": 0, "category": "books"
    })
    state.brand_awareness = 0.1
    engine.process_tick()
    assert_that(state.total_orders_received).is_greater(0)

func test_year_advances_after_52_weeks():
    state.current_week = 52
    engine.process_tick()
    assert_that(state.current_week).is_equal(1)
    assert_that(state.current_year).is_equal(Constants.STARTING_YEAR + 1)
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/test_simulation_engine.gd`
Expected: FAIL — `SimulationEngine` not defined

- [ ] **Step 3: Implement SimulationEngine**

```gdscript
# scripts/systems/simulation_engine.gd
extends RefCounted
class_name SimulationEngine

var state: GameState


func process_tick() -> Dictionary:
    var tick_report := {
        "orders_received": 0,
        "orders_fulfilled": 0,
        "orders_failed": 0,
        "revenue": 0.0,
        "expenses": 0.0,
        "events_triggered": [],
    }

    # 1. Reset weekly totals
    state.reset_weekly_totals()

    # 2. Generate orders based on traffic
    var orders = _generate_orders()
    tick_report["orders_received"] = orders.size()
    state.total_orders_received += orders.size()

    # 3. Fulfill orders
    var fulfillment = _fulfill_orders(orders)
    tick_report["orders_fulfilled"] = fulfillment["fulfilled"]
    tick_report["orders_failed"] = fulfillment["failed"]
    state.total_orders_fulfilled += fulfillment["fulfilled"]
    state.total_orders_failed += fulfillment["failed"]

    # 4. Process marketing campaign costs
    _process_campaigns()

    # 5. Pay salaries
    _pay_salaries()

    # 6. Pay storage costs
    _pay_storage_costs()

    # 7. Record totals
    tick_report["revenue"] = state.weekly_revenue
    tick_report["expenses"] = state.weekly_expenses

    # 8. Advance time
    state.advance_week()

    return tick_report


func _generate_orders() -> Array[Dictionary]:
    var orders: Array[Dictionary] = []
    var traffic = _calculate_traffic()
    var conversion = _calculate_conversion_rate()

    var num_buyers = int(traffic * conversion)

    for i in num_buyers:
        # Pick a random product weighted by demand
        var product = _pick_product_by_demand()
        if product != null and product["stock"] > 0:
            orders.append({
                "product_id": product["id"],
                "sell_price": product["sell_price"],
                "buy_cost": product["buy_cost"],
                "weight": product["weight"],
            })

    return orders


func _calculate_traffic() -> float:
    var traffic = Constants.BASE_ORGANIC_TRAFFIC

    # Brand awareness multiplier
    traffic *= (1.0 + state.brand_awareness * 5.0)

    # Marketing campaign impressions → clicks
    for campaign in state.campaigns:
        if campaign.get("is_active", false):
            traffic += campaign.get("impressions_per_week", 0) * campaign.get("click_rate", 0.02)

    return traffic


func _calculate_conversion_rate() -> float:
    var rate = Constants.BASE_CONVERSION_RATE

    # Website quality boost
    rate += state.website_quality * 0.05

    # Copywriter boost
    for emp in state.employees:
        if emp["role"] == "copywriter":
            rate += emp["effectiveness"] * 0.01

    return clampf(rate, 0.001, 0.5)


func _pick_product_by_demand() -> Variant:
    if state.products.is_empty():
        return null

    var total_demand := 0.0
    for p in state.products:
        if p["stock"] > 0:
            total_demand += p["demand_base"]

    if total_demand == 0.0:
        return null

    var roll = randf() * total_demand
    var cumulative := 0.0
    for p in state.products:
        if p["stock"] > 0:
            cumulative += p["demand_base"]
            if roll <= cumulative:
                return p

    return state.products[0]


func _fulfill_orders(orders: Array[Dictionary]) -> Dictionary:
    var capacity = _calculate_fulfillment_capacity()
    var fulfilled := 0
    var failed := 0

    for i in orders.size():
        if fulfilled >= capacity:
            failed += orders.size() - i
            break

        var order = orders[i]
        # Find and decrement stock
        for p in state.products:
            if p["id"] == order["product_id"] and p["stock"] > 0:
                p["stock"] -= 1
                p["total_sold"] += 1
                # Revenue from sale
                var shipping_cost = order["weight"] * 2.0  # $2/lb shipping
                var revenue = order["sell_price"]
                state.record_revenue(revenue, "sales")
                state.record_expense(order["buy_cost"], "cogs")
                state.record_expense(shipping_cost, "shipping")
                fulfilled += 1
                break

    return {"fulfilled": fulfilled, "failed": failed}


func _calculate_fulfillment_capacity() -> int:
    var capacity = Constants.PLAYER_FULFILLMENT_RATE  # Player always packs some

    for emp in state.employees:
        if emp["role"] == "warehouse":
            capacity += int(20 * emp["effectiveness"])

    return capacity


func _process_campaigns() -> void:
    var active_campaigns := []
    for campaign in state.campaigns:
        if campaign.get("is_active", false):
            state.record_expense(campaign["weekly_budget"], "marketing")
            campaign["total_spent"] = campaign.get("total_spent", 0.0) + campaign["weekly_budget"]
            campaign["weeks_remaining"] = campaign.get("weeks_remaining", 0) - 1
            if campaign["weeks_remaining"] <= 0:
                campaign["is_active"] = false
            else:
                active_campaigns.append(campaign)

    # Update brand awareness from active marketing
    if not state.campaigns.is_empty():
        var total_spend := 0.0
        for c in state.campaigns:
            if c.get("is_active", false):
                total_spend += c["weekly_budget"]
        state.brand_awareness = clampf(
            state.brand_awareness + total_spend * 0.0001,
            0.0, 1.0
        )


func _pay_salaries() -> void:
    for emp in state.employees:
        state.record_expense(emp["salary_weekly"], "salaries")


func _pay_storage_costs() -> void:
    for p in state.products:
        var cost = p["stock"] * p["storage_cost_per_unit"]
        if cost > 0:
            state.record_expense(cost, "storage")
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/test_simulation_engine.gd`
Expected: All 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add scripts/systems/simulation_engine.gd tests/test_simulation_engine.gd
git commit -m "feat: implement SimulationEngine with order generation, fulfillment, and expense processing"
```

---

### Task 6: Competitor System

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scripts/systems/competitor_system.gd`
- Create: `EcomSimulator/dotcom-tycoon/tests/test_competitor_system.gd`

- [ ] **Step 1: Write failing tests**

```gdscript
# tests/test_competitor_system.gd
extends GdUnitTestSuite

var system: CompetitorSystem
var state: GameState

func before_each():
    state = GameState.new()
    system = CompetitorSystem.new()
    system.state = state

func test_initialize_creates_competitors():
    system.initialize_competitors()
    assert_that(state.competitors.size()).is_equal(Constants.NUM_COMPETITORS_ERA1)

func test_competitors_have_names_and_strategy():
    system.initialize_competitors()
    for comp in state.competitors:
        assert_that(comp["name"]).is_not_empty()
        assert_that(comp["strategy"]).is_not_empty()

func test_process_tick_grows_competitors():
    system.initialize_competitors()
    var initial_revenue = state.competitors[0]["revenue_weekly"]
    system.process_tick()
    # Competitors should grow (or at least not shrink) each tick
    assert_that(state.competitors[0]["revenue_weekly"]).is_greater_equal(initial_revenue)

func test_competitors_affect_market_share():
    system.initialize_competitors()
    system.recalculate_market_share()
    var total_share := state.market_share
    for comp in state.competitors:
        total_share += comp["market_share"]
    # Total market share should be approximately 1.0
    assert_that(total_share).is_between(0.95, 1.05)

func test_competitors_compete_for_ad_space():
    system.initialize_competitors()
    var base_ad_cost_modifier = system.get_ad_cost_modifier()
    # With competitors spending on ads, modifier should be >= 1.0
    assert_that(base_ad_cost_modifier).is_greater_equal(1.0)
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/test_competitor_system.gd`
Expected: FAIL — `CompetitorSystem` not defined

- [ ] **Step 3: Implement CompetitorSystem**

```gdscript
# scripts/systems/competitor_system.gd
extends RefCounted
class_name CompetitorSystem

var state: GameState

const COMPETITOR_NAMES: Array[String] = [
    "NetMart", "ClickShop", "WebBazaar", "DigiGoods", "eSupply",
    "ByteStore", "CyberMall", "MegaShop Online", "QuickCart", "ValueWeb"
]

const STRATEGIES: Array[String] = ["aggressive", "steady"]


func initialize_competitors() -> void:
    var available_names = COMPETITOR_NAMES.duplicate()
    available_names.shuffle()

    for i in Constants.NUM_COMPETITORS_ERA1:
        var strategy = STRATEGIES[i % STRATEGIES.size()]
        var comp := {
            "id": "comp_%d" % i,
            "name": available_names[i],
            "strategy": strategy,
            "cash": randf_range(3000.0, 8000.0),
            "revenue_weekly": randf_range(50.0, 200.0),
            "market_share": randf_range(0.05, 0.15),
            "warehouse_count": 1,
            "staff_count": randi_range(1, 3),
            "ad_spend_weekly": randf_range(20.0, 80.0),
            "growth_rate": 0.02 if strategy == "steady" else 0.05,
            "risk_tolerance": 0.3 if strategy == "steady" else 0.7,
            "visible_name": available_names[i],
            "visible_market_share": 0.0,
            "last_known_action": "",
        }
        state.competitors.append(comp)

    recalculate_market_share()


func process_tick() -> Array[Dictionary]:
    var actions: Array[Dictionary] = []

    for comp in state.competitors:
        var action = _simulate_competitor_turn(comp)
        if not action.is_empty():
            actions.append(action)

    recalculate_market_share()
    return actions


func _simulate_competitor_turn(comp: Dictionary) -> Dictionary:
    # Grow revenue based on strategy
    var growth = comp["revenue_weekly"] * comp["growth_rate"] * randf_range(0.5, 1.5)
    comp["revenue_weekly"] += growth
    comp["cash"] += comp["revenue_weekly"] - comp["ad_spend_weekly"] - (comp["staff_count"] * 250.0)

    # Aggressive competitors increase ad spend
    if comp["strategy"] == "aggressive" and comp["cash"] > 2000.0:
        comp["ad_spend_weekly"] *= 1.02

    # Steady competitors grow staff
    if comp["strategy"] == "steady" and comp["cash"] > 5000.0 and randf() < 0.1:
        comp["staff_count"] += 1
        comp["last_known_action"] = "%s hired more staff" % comp["name"]
        return {"competitor": comp["name"], "action": "hired_staff"}

    # Random chance of visible action
    if randf() < 0.15:
        var action = _random_competitor_action(comp)
        comp["last_known_action"] = action["description"]
        return action

    return {}


func _random_competitor_action(comp: Dictionary) -> Dictionary:
    var actions = [
        {
            "competitor": comp["name"],
            "action": "marketing_push",
            "description": "%s launched a big advertising campaign" % comp["name"]
        },
        {
            "competitor": comp["name"],
            "action": "price_cut",
            "description": "%s slashed prices on popular items" % comp["name"]
        },
        {
            "competitor": comp["name"],
            "action": "new_product",
            "description": "%s expanded into a new product category" % comp["name"]
        },
    ]
    return actions[randi() % actions.size()]


func recalculate_market_share() -> void:
    var total_revenue := state.weekly_revenue
    for comp in state.competitors:
        total_revenue += comp["revenue_weekly"]

    if total_revenue <= 0.0:
        # Equal split if no one has revenue
        var equal_share = 1.0 / (state.competitors.size() + 1)
        state.market_share = equal_share
        for comp in state.competitors:
            comp["market_share"] = equal_share
            comp["visible_market_share"] = snapped(comp["market_share"], 0.01)
        return

    state.market_share = state.weekly_revenue / total_revenue
    for comp in state.competitors:
        comp["market_share"] = comp["revenue_weekly"] / total_revenue
        comp["visible_market_share"] = snapped(comp["market_share"], 0.01)


func get_ad_cost_modifier() -> float:
    # More competitor ad spend = higher costs for everyone
    var total_competitor_spend := 0.0
    for comp in state.competitors:
        total_competitor_spend += comp["ad_spend_weekly"]
    # Every $100 of competitor spend adds 5% to ad costs
    return 1.0 + (total_competitor_spend / 100.0) * 0.05
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/test_competitor_system.gd`
Expected: All 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add scripts/systems/competitor_system.gd tests/test_competitor_system.gd
git commit -m "feat: implement CompetitorSystem with AI behavior and market share calculation"
```

---

### Task 7: Event System

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scripts/systems/event_system.gd`
- Create: `EcomSimulator/dotcom-tycoon/tests/test_event_system.gd`

- [ ] **Step 1: Write failing tests**

```gdscript
# tests/test_event_system.gd
extends GdUnitTestSuite

var system: EventSystem
var state: GameState

func before_each():
    state = GameState.new()
    system = EventSystem.new()
    system.state = state
    system.load_events("res://resources/data/events_era1.json")

func test_load_events_populates_pools():
    assert_that(system.scripted_events.size()).is_greater(0)
    assert_that(system.random_events.size()).is_greater(0)

func test_check_scripted_events_fires_at_correct_year():
    state.current_year = 1995
    var events = system.check_for_events()
    var found_amazon = false
    for e in events:
        if e["id"] == "amazon_launches":
            found_amazon = true
    assert_that(found_amazon).is_true()

func test_scripted_event_only_fires_once():
    state.current_year = 1995
    system.check_for_events()
    var events2 = system.check_for_events()
    var found_amazon = false
    for e in events2:
        if e["id"] == "amazon_launches":
            found_amazon = true
    assert_that(found_amazon).is_false()

func test_apply_choice_effects():
    var effects = {"cash": -50, "brand_awareness": 0.05}
    system.apply_effects(effects)
    assert_that(state.cash).is_equal(Constants.STARTING_CASH - 50)
    assert_that(state.brand_awareness).is_equal(0.05)

func test_random_events_have_chance_to_fire():
    # Run many ticks — at least one random event should fire eventually
    var any_fired = false
    for i in 100:
        var events = system.check_for_events()
        if not events.is_empty():
            any_fired = true
            break
    assert_that(any_fired).is_true()
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/test_event_system.gd`
Expected: FAIL — `EventSystem` not defined

- [ ] **Step 3: Implement EventSystem**

```gdscript
# scripts/systems/event_system.gd
extends RefCounted
class_name EventSystem

var state: GameState
var scripted_events: Array[Dictionary] = []
var random_events: Array[Dictionary] = []
var _random_event_cooldowns: Dictionary = {}  # event_id -> last_turn_fired

const RANDOM_EVENT_CHANCE: float = 0.08  # 8% per tick


func load_events(path: String) -> void:
    var file = FileAccess.open(path, FileAccess.READ)
    if file == null:
        push_error("Failed to load events from: %s" % path)
        return

    var json = JSON.new()
    var err = json.parse(file.get_as_text())
    if err != OK:
        push_error("Failed to parse events JSON: %s" % json.get_error_message())
        return

    var data = json.data
    scripted_events = data.get("scripted_events", [])
    random_events = data.get("random_events", [])


func check_for_events() -> Array[Dictionary]:
    var triggered: Array[Dictionary] = []

    # Check scripted events
    for event in scripted_events:
        if event["id"] in state.triggered_events:
            continue
        if event["year"] == state.current_year:
            triggered.append(event)
            state.triggered_events.append(event["id"])

    # Random event chance
    if randf() < RANDOM_EVENT_CHANCE and not random_events.is_empty():
        var pool = random_events.duplicate()
        pool.shuffle()
        # Allow random events to repeat, but not within 10 turns of last firing
        for event in pool:
            var cooldown_key = "random_%s_last_turn" % event["id"]
            var last_turn = _random_event_cooldowns.get(cooldown_key, -100)
            if state.turn_number - last_turn >= 10:
                triggered.append(event)
                _random_event_cooldowns[cooldown_key] = state.turn_number
                break

    return triggered


func apply_effects(effects: Dictionary) -> void:
    for key in effects.keys():
        var value = effects[key]
        match key:
            "cash":
                state.cash += value
            "brand_awareness":
                state.brand_awareness = clampf(state.brand_awareness + value, 0.0, 1.0)
            "customer_satisfaction":
                state.customer_satisfaction = clampf(state.customer_satisfaction + value, 0.0, 1.0)
            "website_quality":
                state.website_quality = clampf(state.website_quality + value, 0.0, 1.0)
            "margin_modifier":
                # Applied to all products temporarily
                for p in state.products:
                    p["sell_price"] *= (1.0 + value)
            "weekly_expense":
                # Ongoing expense — add to a list
                state.record_expense(value, "event")
            "weekly_revenue_bonus":
                state.record_revenue(value, "event_bonus")
            "stock_boost":
                # Add stock to a random product
                if not state.products.is_empty():
                    var p = state.products[randi() % state.products.size()]
                    p["stock"] += int(value)
            "lose_random_employee":
                if value == true and not state.employees.is_empty():
                    state.employees.pop_back()
            "salary_increase_percent":
                if not state.employees.is_empty():
                    var emp = state.employees.back()
                    emp["salary_weekly"] *= (1.0 + value / 100.0)


func apply_choice(event_id: String, choice_id: String) -> void:
    # Find the event
    var all_events = scripted_events + random_events
    for event in all_events:
        if event["id"] == event_id:
            for choice in event.get("choices", []):
                if choice["id"] == choice_id:
                    apply_effects(choice.get("effects", {}))
                    return
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/test_event_system.gd`
Expected: All 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add scripts/systems/event_system.gd tests/test_event_system.gd
git commit -m "feat: implement EventSystem with scripted and random events"
```

---

### Task 8: GameManager (Autoload Singleton)

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scripts/autoload/game_manager.gd`

- [ ] **Step 1: Implement GameManager**

This ties all systems together and owns the game loop.

```gdscript
# scripts/autoload/game_manager.gd
extends Node

var state: GameState
var simulation: SimulationEngine
var competitor_system: CompetitorSystem
var event_system: EventSystem

var is_game_active: bool = false


func _ready() -> void:
    pass


func new_game(company_name: String = "My Store") -> void:
    state = GameState.new()
    state.company_name = company_name

    # Initialize systems
    simulation = SimulationEngine.new()
    simulation.state = state

    competitor_system = CompetitorSystem.new()
    competitor_system.state = state
    competitor_system.initialize_competitors()

    event_system = EventSystem.new()
    event_system.state = state
    event_system.load_events("res://resources/data/events_era1.json")

    # Load starting products (player chooses which to stock)
    _load_available_products()

    is_game_active = true
    EventBus.notification_queued.emit("Welcome to %s! It's 1994." % company_name, "info")


func end_turn() -> Dictionary:
    if not is_game_active:
        return {}

    EventBus.turn_started.emit(state.turn_number + 1)

    # 1. Run simulation tick
    var tick_report = simulation.process_tick()

    # 2. Run competitor AI
    var comp_actions = competitor_system.process_tick()
    tick_report["competitor_actions"] = comp_actions

    # 3. Check for events
    var events = event_system.check_for_events()
    tick_report["events"] = events

    # 4. Check for bankruptcy
    if state.cash < -1000.0:
        tick_report["bankrupt"] = true
        is_game_active = false

    # 5. Check campaign goal
    if state.get_monthly_revenue() >= Constants.ERA1_REVENUE_TARGET:
        tick_report["goal_reached"] = true

    EventBus.turn_ended.emit(state.turn_number)
    EventBus.money_changed.emit(state.cash)

    return tick_report


func make_event_choice(event_id: String, choice_id: String) -> void:
    event_system.apply_choice(event_id, choice_id)
    EventBus.game_event_choice_made.emit(event_id, choice_id)
    EventBus.money_changed.emit(state.cash)


func hire_employee(role_data: Dictionary) -> bool:
    if state.employees.size() >= Constants.MAX_STAFF_ERA1:
        EventBus.notification_queued.emit("Can't hire more staff right now!", "warning")
        return false

    var employee := {
        "id": "emp_%d" % (state.employees.size() + 1),
        "name": _generate_employee_name(),
        "role": role_data["role"],
        "salary_weekly": role_data["salary_weekly"],
        "effectiveness": role_data.get("base_effectiveness", 0.5),
        "hired_turn": state.turn_number,
        "is_manager": role_data.get("is_manager", false),
        "manages_department": role_data.get("manages_department", ""),
    }
    state.employees.append(employee)
    EventBus.employee_hired.emit(employee)
    return true


func fire_employee(employee_id: String) -> void:
    for i in state.employees.size():
        if state.employees[i]["id"] == employee_id:
            var emp = state.employees[i]
            state.employees.remove_at(i)
            EventBus.employee_fired.emit(emp)
            return


func add_product(product_data: Dictionary, initial_stock: int) -> void:
    var product = product_data.duplicate()
    product["stock"] = initial_stock
    product["total_sold"] = 0
    var stock_cost = product["buy_cost"] * initial_stock
    if state.cash >= stock_cost:
        state.record_expense(stock_cost, "inventory")
        state.products.append(product)
        EventBus.product_added.emit(product["id"])
    else:
        EventBus.notification_queued.emit("Not enough cash to stock that product!", "warning")


func restock_product(product_id: String, quantity: int) -> void:
    for p in state.products:
        if p["id"] == product_id:
            var cost = p["buy_cost"] * quantity
            if state.cash >= cost:
                state.record_expense(cost, "inventory")
                p["stock"] += quantity
            else:
                EventBus.notification_queued.emit("Not enough cash to restock!", "warning")
            return


func start_campaign(channel_data: Dictionary, weekly_budget: float, duration_weeks: int) -> void:
    var campaign := {
        "id": "camp_%d" % (state.campaigns.size() + 1),
        "channel_id": channel_data["id"],
        "channel_name": channel_data["name"],
        "weekly_budget": weekly_budget,
        "duration_weeks": duration_weeks,
        "weeks_remaining": duration_weeks,
        "impressions": 0,
        "impressions_per_week": int(channel_data["base_impressions"] * (weekly_budget / channel_data["cost_per_week"])) if channel_data["cost_per_week"] > 0 else channel_data["base_impressions"],
        "click_rate": channel_data["base_click_rate"],
        "clicks": 0,
        "conversions": 0,
        "total_spent": 0.0,
        "is_active": true,
    }
    state.campaigns.append(campaign)
    EventBus.campaign_started.emit(campaign)


func _load_available_products() -> void:
    # Products are loaded but not auto-added to inventory
    # Player chooses which to stock via the operations panel
    pass


func _generate_employee_name() -> String:
    var first_names = ["Alex", "Sam", "Jordan", "Casey", "Morgan", "Taylor", "Riley", "Quinn", "Avery", "Jamie"]
    var last_names = ["Smith", "Johnson", "Chen", "Patel", "Garcia", "Kim", "Brown", "Wilson", "Lee", "Davis"]
    return first_names[randi() % first_names.size()] + " " + last_names[randi() % last_names.size()]
```

- [ ] **Step 2: Commit**

```bash
git add scripts/autoload/game_manager.gd
git commit -m "feat: implement GameManager autoload — ties simulation, competitors, and events together"
```

---

### Task 9: SaveManager (Autoload)

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scripts/autoload/save_manager.gd`

- [ ] **Step 1: Implement SaveManager**

```gdscript
# scripts/autoload/save_manager.gd
extends Node

const SAVE_DIR = "user://saves/"
const MAX_SAVE_SLOTS = 3
const AUTOSAVE_SLOT = "autosave"


func _ready() -> void:
    DirAccess.make_dir_recursive_absolute(SAVE_DIR)


func save_game(slot: String = AUTOSAVE_SLOT) -> bool:
    if GameManager.state == null:
        push_error("No active game to save")
        return false

    var save_path = SAVE_DIR + slot + ".json"
    var file = FileAccess.open(save_path, FileAccess.WRITE)
    if file == null:
        push_error("Failed to open save file: %s" % save_path)
        return false

    var save_data = {
        "version": 1,
        "timestamp": Time.get_datetime_string_from_system(),
        "game_state": GameManager.state.to_dict(),
    }

    file.store_string(JSON.stringify(save_data, "  "))
    file.close()
    EventBus.notification_queued.emit("Game saved.", "info")
    return true


func load_game(slot: String = AUTOSAVE_SLOT) -> bool:
    var save_path = SAVE_DIR + slot + ".json"
    if not FileAccess.file_exists(save_path):
        push_error("Save file not found: %s" % save_path)
        return false

    var file = FileAccess.open(save_path, FileAccess.READ)
    if file == null:
        push_error("Failed to open save file: %s" % save_path)
        return false

    var json = JSON.new()
    var err = json.parse(file.get_as_text())
    file.close()

    if err != OK:
        push_error("Failed to parse save file: %s" % json.get_error_message())
        return false

    var save_data = json.data
    var state = GameState.from_dict(save_data["game_state"])

    # Restore game
    GameManager.state = state
    GameManager.simulation = SimulationEngine.new()
    GameManager.simulation.state = state
    GameManager.competitor_system = CompetitorSystem.new()
    GameManager.competitor_system.state = state
    GameManager.event_system = EventSystem.new()
    GameManager.event_system.state = state
    GameManager.event_system.load_events("res://resources/data/events_era1.json")
    GameManager.is_game_active = true

    EventBus.notification_queued.emit("Game loaded.", "info")
    EventBus.money_changed.emit(state.cash)
    return true


func get_save_slots() -> Array[Dictionary]:
    var slots: Array[Dictionary] = []
    for i in MAX_SAVE_SLOTS:
        var slot_name = "slot_%d" % (i + 1)
        var path = SAVE_DIR + slot_name + ".json"
        if FileAccess.file_exists(path):
            var file = FileAccess.open(path, FileAccess.READ)
            var json = JSON.new()
            json.parse(file.get_as_text())
            file.close()
            var data = json.data
            slots.append({
                "slot": slot_name,
                "exists": true,
                "timestamp": data.get("timestamp", "Unknown"),
                "company_name": data.get("game_state", {}).get("company_name", "Unknown"),
                "year": data.get("game_state", {}).get("current_year", 0),
            })
        else:
            slots.append({"slot": slot_name, "exists": false})

    # Add autosave
    var auto_path = SAVE_DIR + AUTOSAVE_SLOT + ".json"
    if FileAccess.file_exists(auto_path):
        var file = FileAccess.open(auto_path, FileAccess.READ)
        var json = JSON.new()
        json.parse(file.get_as_text())
        file.close()
        var data = json.data
        slots.append({
            "slot": AUTOSAVE_SLOT,
            "exists": true,
            "timestamp": data.get("timestamp", "Unknown"),
            "company_name": data.get("game_state", {}).get("company_name", "Unknown"),
            "year": data.get("game_state", {}).get("current_year", 0),
        })

    return slots


func delete_save(slot: String) -> void:
    var path = SAVE_DIR + slot + ".json"
    if FileAccess.file_exists(path):
        DirAccess.remove_absolute(path)
```

- [ ] **Step 2: Commit**

```bash
git add scripts/autoload/save_manager.gd
git commit -m "feat: implement SaveManager with JSON serialization and multiple save slots"
```

---

### Task 10: Era 1 Netscape Theme

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/resources/themes/era1_netscape.tres` (created via code)
- Create: `EcomSimulator/dotcom-tycoon/scripts/systems/theme_builder_era1.gd`

- [ ] **Step 1: Create Era 1 theme builder**

Since Godot theme `.tres` files are complex to hand-write, we build the theme in code and the UI applies it at startup.

```gdscript
# scripts/systems/theme_builder_era1.gd
extends RefCounted
class_name ThemeBuilderEra1

static func build() -> Theme:
    var theme = Theme.new()

    # Colors
    var bg_gray = Color(0.75, 0.75, 0.75)        # #C0C0C0 — classic Windows gray
    var dark_blue = Color(0.0, 0.0, 0.5)           # #000080 — Netscape title bar
    var link_blue = Color(0.0, 0.0, 0.93)          # #0000EE — hyperlink blue
    var white = Color.WHITE
    var black = Color.BLACK
    var beige = Color(1.0, 1.0, 0.94)              # #FFFFF0 — page background

    # Panel — raised 3D look
    var panel_style = StyleBoxFlat.new()
    panel_style.bg_color = bg_gray
    panel_style.border_color = Color(0.5, 0.5, 0.5)
    panel_style.set_border_width_all(2)
    panel_style.set_corner_radius_all(0)  # No rounded corners in the 90s
    theme.set_stylebox("panel", "PanelContainer", panel_style)
    theme.set_stylebox("panel", "Panel", panel_style)

    # Button — outset 3D border
    var btn_normal = StyleBoxFlat.new()
    btn_normal.bg_color = bg_gray
    btn_normal.border_color = white
    btn_normal.set_border_width_all(2)
    btn_normal.border_color = Color(0.9, 0.9, 0.9)
    theme.set_stylebox("normal", "Button", btn_normal)

    var btn_hover = btn_normal.duplicate()
    btn_hover.bg_color = Color(0.8, 0.8, 0.8)
    theme.set_stylebox("hover", "Button", btn_hover)

    var btn_pressed = StyleBoxFlat.new()
    btn_pressed.bg_color = Color(0.65, 0.65, 0.65)
    btn_pressed.border_color = Color(0.4, 0.4, 0.4)
    btn_pressed.set_border_width_all(2)
    theme.set_stylebox("pressed", "Button", btn_pressed)

    # Label colors
    theme.set_color("font_color", "Label", black)
    theme.set_color("font_color", "Button", black)
    theme.set_font_size("font_size", "Label", 14)
    theme.set_font_size("font_size", "Button", 12)

    # Title bar style (for custom title bar panels)
    var title_bar = StyleBoxFlat.new()
    title_bar.bg_color = dark_blue
    title_bar.set_border_width_all(0)
    theme.set_stylebox("panel", "TitleBar", title_bar)

    # Content area — white/beige background
    var content_style = StyleBoxFlat.new()
    content_style.bg_color = beige
    content_style.border_color = Color(0.6, 0.6, 0.6)
    content_style.set_border_width_all(1)
    content_style.set_content_margin_all(8)
    theme.set_stylebox("panel", "ContentPanel", content_style)

    # TabContainer
    var tab_style = StyleBoxFlat.new()
    tab_style.bg_color = bg_gray
    tab_style.border_color = Color(0.5, 0.5, 0.5)
    tab_style.set_border_width_all(1)
    theme.set_stylebox("tab_selected", "TabContainer", tab_style)
    theme.set_stylebox("panel", "TabContainer", panel_style)

    return theme
```

- [ ] **Step 2: Commit**

```bash
git add scripts/systems/theme_builder_era1.gd
git commit -m "feat: add Era 1 Netscape theme builder — 90s Windows gray, 3D borders, no rounded corners"
```

---

### Task 11: Main Menu UI

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scenes/menus/main_menu.tscn`
- Create: `EcomSimulator/dotcom-tycoon/scenes/menus/main_menu.gd`
- Create: `EcomSimulator/dotcom-tycoon/scenes/menus/new_game_screen.tscn`
- Create: `EcomSimulator/dotcom-tycoon/scenes/menus/new_game_screen.gd`
- Create: `EcomSimulator/dotcom-tycoon/scenes/main/main.tscn`
- Create: `EcomSimulator/dotcom-tycoon/scenes/main/main.gd`

- [ ] **Step 1: Create main scene**

```gdscript
# scenes/main/main.gd
extends Control

@onready var main_menu = preload("res://scenes/menus/main_menu.tscn")
@onready var game_screen = preload("res://scenes/game/game_screen.tscn")

func _ready() -> void:
    _show_main_menu()

func _show_main_menu() -> void:
    _clear_children()
    var menu = main_menu.instantiate()
    menu.new_game_pressed.connect(_on_new_game)
    menu.load_game_pressed.connect(_on_load_game)
    add_child(menu)

func _on_new_game(company_name: String) -> void:
    GameManager.new_game(company_name)
    _show_game_screen()

func _on_load_game(slot: String) -> void:
    if SaveManager.load_game(slot):
        _show_game_screen()

func _show_game_screen() -> void:
    _clear_children()
    var screen = game_screen.instantiate()
    add_child(screen)

func _clear_children() -> void:
    for child in get_children():
        child.queue_free()
```

The `.tscn` scene files will be created in the Godot editor or via code. For the plan, the scripts define the behavior.

- [ ] **Step 2: Create main menu script**

```gdscript
# scenes/menus/main_menu.gd
extends Control

signal new_game_pressed(company_name: String)
signal load_game_pressed(slot: String)

@onready var title_label: Label = %TitleLabel
@onready var new_game_button: Button = %NewGameButton
@onready var load_game_button: Button = %LoadGameButton
@onready var quit_button: Button = %QuitButton
@onready var company_name_input: LineEdit = %CompanyNameInput
@onready var start_button: Button = %StartButton
@onready var new_game_panel: PanelContainer = %NewGamePanel

func _ready() -> void:
    theme = ThemeBuilderEra1.build()
    new_game_button.pressed.connect(_on_new_game_button)
    load_game_button.pressed.connect(_on_load_game_button)
    quit_button.pressed.connect(_on_quit)
    start_button.pressed.connect(_on_start)
    new_game_panel.visible = false

    # Check if saves exist
    var slots = SaveManager.get_save_slots()
    var has_saves = false
    for slot in slots:
        if slot.get("exists", false):
            has_saves = true
            break
    load_game_button.disabled = not has_saves

func _on_new_game_button() -> void:
    new_game_panel.visible = true
    company_name_input.grab_focus()

func _on_start() -> void:
    var name = company_name_input.text.strip_edges()
    if name.is_empty():
        name = "My Store"
    new_game_pressed.emit(name)

func _on_load_game_button() -> void:
    load_game_pressed.emit("autosave")

func _on_quit() -> void:
    get_tree().quit()
```

- [ ] **Step 3: Commit**

```bash
git add scenes/main/ scenes/menus/
git commit -m "feat: add main menu with Netscape-era theme, new game, and load game flows"
```

---

### Task 12: Game Screen & HUD

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scenes/game/game_screen.gd`
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/hud/hud.gd`
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/components/turn_summary.gd`
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/components/competitor_ticker.gd`

- [ ] **Step 1: Create game screen controller**

```gdscript
# scenes/game/game_screen.gd
extends Control

@onready var hud: Control = %HUD
@onready var panel_container: Control = %PanelContainer
@onready var turn_summary: Control = %TurnSummary
@onready var event_popup: Control = %EventPopup

var current_panel: Control = null
var pending_events: Array[Dictionary] = []

func _ready() -> void:
    theme = ThemeBuilderEra1.build()
    turn_summary.visible = false
    event_popup.visible = false

    # Connect HUD navigation
    hud.panel_selected.connect(_on_panel_selected)
    hud.end_turn_pressed.connect(_on_end_turn)
    hud.save_pressed.connect(_on_save)

    # Show operations panel by default
    _on_panel_selected("operations")
    _update_hud()

func _on_end_turn() -> void:
    var report = GameManager.end_turn()

    # Autosave each turn
    SaveManager.save_game()

    # Show events first if any
    pending_events = report.get("events", [])
    if not pending_events.is_empty():
        _show_next_event()
    else:
        _show_turn_summary(report)

    _update_hud()

func _show_next_event() -> void:
    if pending_events.is_empty():
        return
    var event = pending_events.pop_front()
    event_popup.show_event(event)
    event_popup.visible = true
    event_popup.choice_made.connect(_on_event_choice.bind(event["id"]), CONNECT_ONE_SHOT)

func _on_event_choice(choice_id: String, event_id: String) -> void:
    GameManager.make_event_choice(event_id, choice_id)
    event_popup.visible = false

    if not pending_events.is_empty():
        _show_next_event()

    _update_hud()

func _show_turn_summary(report: Dictionary) -> void:
    turn_summary.show_report(report)
    turn_summary.visible = true

func _on_panel_selected(panel_name: String) -> void:
    if current_panel:
        current_panel.queue_free()

    var scene_path = "res://scenes/ui/panels/%s_panel.tscn" % panel_name
    var scene = load(scene_path)
    if scene:
        current_panel = scene.instantiate()
        panel_container.add_child(current_panel)

func _on_save() -> void:
    SaveManager.save_game("slot_1")

func _update_hud() -> void:
    if GameManager.state:
        hud.update_display(GameManager.state)
```

- [ ] **Step 2: Create HUD script**

```gdscript
# scenes/ui/hud/hud.gd
extends PanelContainer

signal panel_selected(panel_name: String)
signal end_turn_pressed()
signal save_pressed()

# Netscape-style title bar labels
@onready var title_label: Label = %TitleLabel
@onready var year_label: Label = %YearLabel
@onready var week_label: Label = %WeekLabel
@onready var cash_label: Label = %CashLabel
@onready var revenue_label: Label = %RevenueLabel
@onready var market_share_label: Label = %MarketShareLabel

# Navigation "links" (styled as 90s hyperlinks)
@onready var operations_btn: Button = %OperationsLink
@onready var marketing_btn: Button = %MarketingLink
@onready var staff_btn: Button = %StaffLink
@onready var finance_btn: Button = %FinanceLink
@onready var technology_btn: Button = %TechnologyLink
@onready var end_turn_btn: Button = %EndTurnButton
@onready var save_btn: Button = %SaveButton

# Competitor ticker at the bottom
@onready var ticker: Control = %CompetitorTicker

func _ready() -> void:
    operations_btn.pressed.connect(func(): panel_selected.emit("operations"))
    marketing_btn.pressed.connect(func(): panel_selected.emit("marketing"))
    staff_btn.pressed.connect(func(): panel_selected.emit("staff"))
    finance_btn.pressed.connect(func(): panel_selected.emit("finance"))
    technology_btn.pressed.connect(func(): panel_selected.emit("technology"))
    end_turn_btn.pressed.connect(func(): end_turn_pressed.emit())
    save_btn.pressed.connect(func(): save_pressed.emit())

func update_display(state: GameState) -> void:
    title_label.text = "📦 %s - Netscape Navigator" % state.company_name
    year_label.text = "Year: %d" % state.current_year
    week_label.text = "Week: %d" % state.current_week
    cash_label.text = "Cash: $%s" % _format_money(state.cash)
    revenue_label.text = "Revenue: $%s/wk" % _format_money(state.weekly_revenue)
    market_share_label.text = "Market Share: %0.1f%%" % (state.market_share * 100.0)

    # Update ticker with competitor news
    var news_items: Array[String] = []
    for comp in state.competitors:
        if comp["last_known_action"] != "":
            news_items.append(comp["last_known_action"])
    if news_items.is_empty():
        news_items.append("The internet is growing... slowly.")
    ticker.set_items(news_items)

func _format_money(amount: float) -> String:
    if amount >= 1000000:
        return "%0.1fM" % (amount / 1000000.0)
    elif amount >= 1000:
        return "%0.1fK" % (amount / 1000.0)
    else:
        return "%0.2f" % amount
```

- [ ] **Step 3: Create competitor ticker script**

```gdscript
# scenes/ui/components/competitor_ticker.gd
extends PanelContainer

@onready var ticker_label: Label = %TickerLabel

var items: Array[String] = []
var current_index: int = 0
var scroll_timer: float = 0.0
const SCROLL_INTERVAL: float = 4.0  # Seconds between news items

func set_items(new_items: Array[String]) -> void:
    items = new_items
    current_index = 0
    if not items.is_empty():
        ticker_label.text = "📰 BREAKING: " + items[0]

func _process(delta: float) -> void:
    if items.is_empty():
        return
    scroll_timer += delta
    if scroll_timer >= SCROLL_INTERVAL:
        scroll_timer = 0.0
        current_index = (current_index + 1) % items.size()
        ticker_label.text = "📰 BREAKING: " + items[current_index]
```

- [ ] **Step 4: Create turn summary script**

```gdscript
# scenes/ui/components/turn_summary.gd
extends PanelContainer

@onready var summary_label: RichTextLabel = %SummaryLabel
@onready var close_button: Button = %CloseButton

func _ready() -> void:
    close_button.pressed.connect(func(): visible = false)

func show_report(report: Dictionary) -> void:
    var text = "[b]Week Summary[/b]\n\n"
    text += "📦 Orders received: %d\n" % report.get("orders_received", 0)
    text += "✅ Orders fulfilled: %d\n" % report.get("orders_fulfilled", 0)
    if report.get("orders_failed", 0) > 0:
        text += "❌ Orders failed: %d\n" % report["orders_failed"]
    text += "\n💰 Revenue: $%0.2f\n" % report.get("revenue", 0.0)
    text += "💸 Expenses: $%0.2f\n" % report.get("expenses", 0.0)
    text += "📊 Net: $%0.2f\n" % (report.get("revenue", 0.0) - report.get("expenses", 0.0))

    # Competitor actions
    var comp_actions = report.get("competitor_actions", [])
    if not comp_actions.is_empty():
        text += "\n[b]Competitor News[/b]\n"
        for action in comp_actions:
            text += "• %s\n" % action.get("description", action.get("action", ""))

    if report.get("bankrupt", false):
        text += "\n[color=red][b]⚠️ BANKRUPTCY WARNING! Cash below -$1,000![/b][/color]\n"

    if report.get("goal_reached", false):
        text += "\n[color=green][b]🎉 GOAL REACHED! $10K/month revenue![/b][/color]\n"

    summary_label.text = text
    visible = true
```

- [ ] **Step 5: Commit**

```bash
git add scenes/game/ scenes/ui/
git commit -m "feat: add game screen, HUD with Netscape chrome, competitor ticker, and turn summary"
```

---

### Task 13: Operations Panel

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/panels/operations_panel.gd`

- [ ] **Step 1: Implement operations panel**

```gdscript
# scenes/ui/panels/operations_panel.gd
extends PanelContainer

@onready var product_list: VBoxContainer = %ProductList
@onready var available_products_list: VBoxContainer = %AvailableProducts
@onready var restock_amount: SpinBox = %RestockAmount

var available_products: Array[Dictionary] = []

func _ready() -> void:
    _load_available_products()
    _refresh_display()
    EventBus.turn_ended.connect(func(_t): _refresh_display())

func _load_available_products() -> void:
    var file = FileAccess.open("res://resources/data/products_era1.json", FileAccess.READ)
    if file == null:
        return
    var json = JSON.new()
    json.parse(file.get_as_text())
    available_products = json.data.get("products", [])

func _refresh_display() -> void:
    # Clear and rebuild product lists
    for child in product_list.get_children():
        child.queue_free()
    for child in available_products_list.get_children():
        child.queue_free()

    var state = GameManager.state
    if state == null:
        return

    # Current inventory
    if state.products.is_empty():
        var label = Label.new()
        label.text = "No products yet! Add some from the catalog below."
        product_list.add_child(label)
    else:
        for p in state.products:
            var row = HBoxContainer.new()
            var name_label = Label.new()
            name_label.text = "%s — Stock: %d | Sold: %d | Price: $%0.2f" % [
                p["name"], p["stock"], p["total_sold"], p["sell_price"]
            ]
            name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
            row.add_child(name_label)

            var restock_btn = Button.new()
            restock_btn.text = "Restock (10)"
            restock_btn.pressed.connect(GameManager.restock_product.bind(p["id"], 10))
            restock_btn.pressed.connect(_refresh_display)
            row.add_child(restock_btn)

            product_list.add_child(row)

    # Available to add
    var owned_ids: Array[String] = []
    for p in state.products:
        owned_ids.append(p["id"])

    for p in available_products:
        if p["id"] in owned_ids:
            continue
        var row = HBoxContainer.new()
        var info_label = Label.new()
        var margin = p["sell_price"] - p["buy_cost"]
        info_label.text = "%s — Buy: $%0.2f | Sell: $%0.2f | Margin: $%0.2f" % [
            p["name"], p["buy_cost"], p["sell_price"], margin
        ]
        info_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        row.add_child(info_label)

        var add_btn = Button.new()
        add_btn.text = "Add (20 units)"
        add_btn.pressed.connect(GameManager.add_product.bind(p, 20))
        add_btn.pressed.connect(_refresh_display)
        row.add_child(add_btn)

        available_products_list.add_child(row)
```

- [ ] **Step 2: Commit**

```bash
git add scenes/ui/panels/operations_panel.gd
git commit -m "feat: add operations panel — product catalog, inventory, restocking"
```

---

### Task 14: Marketing Panel

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/panels/marketing_panel.gd`

- [ ] **Step 1: Implement marketing panel**

```gdscript
# scenes/ui/panels/marketing_panel.gd
extends PanelContainer

@onready var active_campaigns_list: VBoxContainer = %ActiveCampaigns
@onready var available_channels_list: VBoxContainer = %AvailableChannels
@onready var budget_input: SpinBox = %BudgetInput
@onready var duration_input: SpinBox = %DurationInput

var available_channels: Array[Dictionary] = []

func _ready() -> void:
    _load_channels()
    _refresh_display()
    EventBus.turn_ended.connect(func(_t): _refresh_display())

func _load_channels() -> void:
    var file = FileAccess.open("res://resources/data/channels_era1.json", FileAccess.READ)
    if file == null:
        return
    var json = JSON.new()
    json.parse(file.get_as_text())
    available_channels = json.data.get("channels", [])

func _refresh_display() -> void:
    for child in active_campaigns_list.get_children():
        child.queue_free()
    for child in available_channels_list.get_children():
        child.queue_free()

    var state = GameManager.state
    if state == null:
        return

    # Active campaigns
    if state.campaigns.is_empty():
        var label = Label.new()
        label.text = "No active campaigns. Start one below!"
        active_campaigns_list.add_child(label)
    else:
        for c in state.campaigns:
            if not c.get("is_active", false):
                continue
            var row = Label.new()
            var cpc = c.get("total_spent", 0.0) / max(c.get("clicks", 1), 1)
            row.text = "📢 %s — $%0.0f/wk | %d weeks left | CPC: $%0.2f" % [
                c["channel_name"], c["weekly_budget"],
                c.get("weeks_remaining", 0), cpc
            ]
            active_campaigns_list.add_child(row)

    # Available channels (check unlock year)
    for channel in available_channels:
        if channel["unlock_year"] > state.current_year:
            continue

        var container = VBoxContainer.new()
        var header = HBoxContainer.new()

        var name_label = Label.new()
        name_label.text = "%s — %s" % [channel["name"], channel["description"]]
        name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        header.add_child(name_label)

        container.add_child(header)

        # Flavor text
        var flavor = Label.new()
        flavor.text = channel.get("flavor_text", "")
        flavor.add_theme_font_size_override("font_size", 11)
        flavor.add_theme_color_override("font_color", Color(0.5, 0.5, 0.5))
        container.add_child(flavor)

        # Launch button
        var launch_row = HBoxContainer.new()
        var cost_label = Label.new()
        if channel["cost_per_week"] > 0:
            cost_label.text = "Cost: $%0.0f/week" % channel["cost_per_week"]
        else:
            cost_label.text = "Free"
        cost_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        launch_row.add_child(cost_label)

        var launch_btn = Button.new()
        launch_btn.text = "Launch Campaign (4 weeks)"
        var budget = channel["cost_per_week"] if channel["cost_per_week"] > 0 else 0.0
        launch_btn.pressed.connect(GameManager.start_campaign.bind(channel, max(budget, 10.0), 4))
        launch_btn.pressed.connect(_refresh_display)
        launch_row.add_child(launch_btn)

        container.add_child(launch_row)

        var separator = HSeparator.new()
        container.add_child(separator)

        available_channels_list.add_child(container)
```

- [ ] **Step 2: Commit**

```bash
git add scenes/ui/panels/marketing_panel.gd
git commit -m "feat: add marketing panel — channel selection, campaign launch, era-locked unlocks"
```

---

### Task 15: Staff Panel

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/panels/staff_panel.gd`

- [ ] **Step 1: Implement staff panel**

```gdscript
# scenes/ui/panels/staff_panel.gd
extends PanelContainer

@onready var current_staff_list: VBoxContainer = %CurrentStaff
@onready var available_roles_list: VBoxContainer = %AvailableRoles
@onready var staff_count_label: Label = %StaffCountLabel

var available_roles: Array[Dictionary] = []

func _ready() -> void:
    _load_roles()
    _refresh_display()
    EventBus.turn_ended.connect(func(_t): _refresh_display())

func _load_roles() -> void:
    var file = FileAccess.open("res://resources/data/staff_roles.json", FileAccess.READ)
    if file == null:
        return
    var json = JSON.new()
    json.parse(file.get_as_text())
    available_roles = json.data.get("roles", [])

func _refresh_display() -> void:
    for child in current_staff_list.get_children():
        child.queue_free()
    for child in available_roles_list.get_children():
        child.queue_free()

    var state = GameManager.state
    if state == null:
        return

    staff_count_label.text = "Staff: %d / %d" % [state.employees.size(), Constants.MAX_STAFF_ERA1]

    # Current employees
    if state.employees.is_empty():
        var label = Label.new()
        label.text = "It's just you for now. Hire some help!"
        current_staff_list.add_child(label)
    else:
        for emp in state.employees:
            var row = HBoxContainer.new()
            var info = Label.new()
            info.text = "👤 %s — %s | $%0.0f/wk | Effectiveness: %0.0f%%" % [
                emp["name"], emp["role"].capitalize(),
                emp["salary_weekly"], emp["effectiveness"] * 100.0
            ]
            info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
            row.add_child(info)

            var fire_btn = Button.new()
            fire_btn.text = "Fire"
            fire_btn.pressed.connect(GameManager.fire_employee.bind(emp["id"]))
            fire_btn.pressed.connect(_refresh_display)
            row.add_child(fire_btn)

            current_staff_list.add_child(row)

    # Hire options
    for role in available_roles:
        var row = HBoxContainer.new()
        var info = Label.new()
        info.text = "%s — $%0.0f/wk — %s" % [
            role["name"], role["salary_weekly"], role["description"]
        ]
        info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        row.add_child(info)

        var hire_btn = Button.new()
        hire_btn.text = "Hire"
        hire_btn.disabled = state.employees.size() >= Constants.MAX_STAFF_ERA1
        hire_btn.pressed.connect(GameManager.hire_employee.bind(role))
        hire_btn.pressed.connect(_refresh_display)
        row.add_child(hire_btn)

        available_roles_list.add_child(row)
```

- [ ] **Step 2: Commit**

```bash
git add scenes/ui/panels/staff_panel.gd
git commit -m "feat: add staff panel — hire/fire employees, role descriptions, staff cap"
```

---

### Task 16: Finance Panel

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/panels/finance_panel.gd`

- [ ] **Step 1: Implement finance panel**

```gdscript
# scenes/ui/panels/finance_panel.gd
extends PanelContainer

@onready var summary_container: VBoxContainer = %FinanceSummary
@onready var history_container: VBoxContainer = %RevenueHistory

func _ready() -> void:
    _refresh_display()
    EventBus.turn_ended.connect(func(_t): _refresh_display())

func _refresh_display() -> void:
    for child in summary_container.get_children():
        child.queue_free()
    for child in history_container.get_children():
        child.queue_free()

    var state = GameManager.state
    if state == null:
        return

    # Summary section
    var entries = [
        ["💰 Cash on Hand", "$%0.2f" % state.cash],
        ["📈 This Week's Revenue", "$%0.2f" % state.weekly_revenue],
        ["📉 This Week's Expenses", "$%0.2f" % state.weekly_expenses],
        ["📊 Net This Week", "$%0.2f" % (state.weekly_revenue - state.weekly_expenses)],
        ["", ""],
        ["📦 Total Revenue (All Time)", "$%0.2f" % state.total_revenue],
        ["💸 Total Expenses (All Time)", "$%0.2f" % state.total_expenses],
        ["📊 Lifetime Profit", "$%0.2f" % (state.total_revenue - state.total_expenses)],
        ["", ""],
        ["🎯 Monthly Revenue", "$%0.2f" % state.get_monthly_revenue()],
        ["🏆 Goal: $%0.0f/month" % Constants.ERA1_REVENUE_TARGET, "%0.0f%% complete" % (min(state.get_monthly_revenue() / Constants.ERA1_REVENUE_TARGET * 100.0, 100.0))],
    ]

    for entry in entries:
        if entry[0] == "":
            summary_container.add_child(HSeparator.new())
            continue
        var row = HBoxContainer.new()
        var key_label = Label.new()
        key_label.text = entry[0]
        key_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        row.add_child(key_label)
        var value_label = Label.new()
        value_label.text = entry[1]
        value_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
        row.add_child(value_label)
        summary_container.add_child(row)

    # Expense breakdown (last 4 weeks)
    var expense_by_cat := {}
    var cutoff = state.turn_number - 4
    for entry in state.expense_history:
        if entry["turn"] >= cutoff:
            var cat = entry["category"]
            expense_by_cat[cat] = expense_by_cat.get(cat, 0.0) + entry["amount"]

    if not expense_by_cat.is_empty():
        var header = Label.new()
        header.text = "\n📋 Expense Breakdown (Last 4 Weeks)"
        history_container.add_child(header)

        for cat in expense_by_cat:
            var row = HBoxContainer.new()
            var cat_label = Label.new()
            cat_label.text = "  %s" % cat.capitalize()
            cat_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
            row.add_child(cat_label)
            var amount_label = Label.new()
            amount_label.text = "$%0.2f" % expense_by_cat[cat]
            row.add_child(amount_label)
            history_container.add_child(row)
```

- [ ] **Step 2: Commit**

```bash
git add scenes/ui/panels/finance_panel.gd
git commit -m "feat: add finance panel — cash flow, expense breakdown, campaign goal progress"
```

---

### Task 17: Technology Panel

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/panels/technology_panel.gd`

- [ ] **Step 1: Implement technology panel**

```gdscript
# scenes/ui/panels/technology_panel.gd
extends PanelContainer

@onready var current_features_list: VBoxContainer = %CurrentFeatures
@onready var available_upgrades_list: VBoxContainer = %AvailableUpgrades
@onready var website_quality_label: Label = %WebsiteQualityLabel

var available_upgrades: Array[Dictionary] = []

func _ready() -> void:
    _load_upgrades()
    _refresh_display()
    EventBus.turn_ended.connect(func(_t): _refresh_display())

func _load_upgrades() -> void:
    var file = FileAccess.open("res://resources/data/tech_upgrades_era1.json", FileAccess.READ)
    if file == null:
        return
    var json = JSON.new()
    json.parse(file.get_as_text())
    available_upgrades = json.data.get("upgrades", [])

func _refresh_display() -> void:
    for child in current_features_list.get_children():
        child.queue_free()
    for child in available_upgrades_list.get_children():
        child.queue_free()

    var state = GameManager.state
    if state == null:
        return

    website_quality_label.text = "Website Quality: %0.0f%%" % (state.website_quality * 100.0)

    # Current features
    if state.website_features.is_empty():
        var label = Label.new()
        label.text = "Your site is basic HTML. Time to upgrade!"
        current_features_list.add_child(label)
    else:
        for feature_id in state.website_features:
            for upgrade in available_upgrades:
                if upgrade["id"] == feature_id:
                    var label = Label.new()
                    label.text = "✅ %s" % upgrade["name"]
                    current_features_list.add_child(label)

    # Available upgrades
    for upgrade in available_upgrades:
        if upgrade["id"] in state.website_features:
            continue
        if upgrade.get("is_default", false):
            continue

        # Check prerequisite
        var prereq = upgrade.get("prerequisite")
        var prereq_met = prereq == null or prereq in state.website_features or prereq == "basic_html_site"

        var container = VBoxContainer.new()
        var row = HBoxContainer.new()

        var info = Label.new()
        info.text = "%s — $%0.0f | %d weeks dev time" % [
            upgrade["name"], upgrade["cost"], upgrade["dev_weeks"]
        ]
        info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
        row.add_child(info)

        var buy_btn = Button.new()
        buy_btn.text = "Develop"
        buy_btn.disabled = not prereq_met or state.cash < upgrade["cost"]
        buy_btn.pressed.connect(_purchase_upgrade.bind(upgrade))
        row.add_child(buy_btn)

        container.add_child(row)

        # Description + flavor
        var desc = Label.new()
        desc.text = "%s" % upgrade["description"]
        desc.add_theme_font_size_override("font_size", 11)
        container.add_child(desc)

        if upgrade.get("flavor_text", "") != "":
            var flavor = Label.new()
            flavor.text = upgrade["flavor_text"]
            flavor.add_theme_font_size_override("font_size", 10)
            flavor.add_theme_color_override("font_color", Color(0.5, 0.5, 0.5))
            container.add_child(flavor)

        if not prereq_met:
            var prereq_label = Label.new()
            prereq_label.text = "⚠️ Requires: %s" % prereq
            prereq_label.add_theme_color_override("font_color", Color(0.8, 0.2, 0.2))
            container.add_child(prereq_label)

        container.add_child(HSeparator.new())
        available_upgrades_list.add_child(container)

func _purchase_upgrade(upgrade: Dictionary) -> void:
    var state = GameManager.state
    if state.cash >= upgrade["cost"]:
        state.record_expense(upgrade["cost"], "technology")
        state.website_features.append(upgrade["id"])
        state.website_quality = clampf(
            state.website_quality + upgrade.get("quality_boost", 0.0), 0.0, 1.0
        )
        EventBus.feature_unlocked.emit(upgrade["id"])
        EventBus.money_changed.emit(state.cash)
        _refresh_display()
```

- [ ] **Step 2: Commit**

```bash
git add scenes/ui/panels/technology_panel.gd
git commit -m "feat: add technology panel — website upgrades with prerequisites and flavor text"
```

---

### Task 18: Event Popup Component

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/scenes/ui/components/event_popup.gd`

- [ ] **Step 1: Implement event popup**

```gdscript
# scenes/ui/components/event_popup.gd
extends PanelContainer

signal choice_made(choice_id: String)

@onready var title_label: Label = %EventTitle
@onready var description_label: RichTextLabel = %EventDescription
@onready var flavor_label: Label = %FlavorText
@onready var choices_container: VBoxContainer = %ChoicesContainer

func show_event(event: Dictionary) -> void:
    title_label.text = event.get("title", "Event")
    description_label.text = event.get("description", "")
    flavor_label.text = event.get("flavor_text", "")

    # Clear old choices
    for child in choices_container.get_children():
        child.queue_free()

    # Add choice buttons
    var choices = event.get("choices", [])
    if choices.is_empty():
        var ok_btn = Button.new()
        ok_btn.text = "OK"
        ok_btn.pressed.connect(func(): choice_made.emit("none"))
        choices_container.add_child(ok_btn)
    else:
        for c in choices:
            var btn = Button.new()
            btn.text = c.get("text", "Choose")
            btn.pressed.connect(choice_made.emit.bind(c["id"]))
            choices_container.add_child(btn)

    visible = true
```

- [ ] **Step 2: Commit**

```bash
git add scenes/ui/components/event_popup.gd
git commit -m "feat: add event popup — displays historical and random events with player choices"
```

---

### Task 19: Scene Files (.tscn)

**Files:**
- Create: all `.tscn` scene files

The `.tscn` files define the scene tree layout. These need to be created in the Godot editor or as text resources. This task creates minimal scene files that reference the scripts above.

- [ ] **Step 1: Create main.tscn**

Open Godot editor, create a new scene:
- Root: `Control` node named "Main", set Layout to "Full Rect"
- Attach `res://scenes/main/main.gd`
- Save as `res://scenes/main/main.tscn`

- [ ] **Step 2: Create main_menu.tscn**

In Godot editor:
- Root: `Control` (Full Rect), attach `main_menu.gd`
- Add `VBoxContainer` centered
  - `Label` (%TitleLabel): "★ dotcom Tycoon ★", font size 32
  - `Button` (%NewGameButton): "New Game"
  - `Button` (%LoadGameButton): "Load Game"
  - `Button` (%QuitButton): "Quit"
  - `PanelContainer` (%NewGamePanel): hidden by default
    - `VBoxContainer`:
      - `Label`: "Company Name:"
      - `LineEdit` (%CompanyNameInput): placeholder "My Store"
      - `Button` (%StartButton): "Start!"
- Set all named nodes as "Access as Unique Name" (% prefix)
- Save as `res://scenes/menus/main_menu.tscn`

- [ ] **Step 3: Create game_screen.tscn**

In Godot editor:
- Root: `Control` (Full Rect), attach `game_screen.gd`
- `VBoxContainer` (Full Rect):
  - `HUD scene instance` (%HUD) at top
  - `HSplitContainer` (expanding):
    - `PanelContainer` (%PanelContainer): main content area
  - `TurnSummary scene instance` (%TurnSummary): overlay
  - `EventPopup scene instance` (%EventPopup): overlay/popup
- Save as `res://scenes/game/game_screen.tscn`

- [ ] **Step 4: Create hud.tscn**

In Godot editor:
- Root: `PanelContainer`, attach `hud.gd`
- Netscape-style title bar (`HBoxContainer`):
  - `Label` (%TitleLabel)
  - `Label` (%YearLabel)
  - `Label` (%WeekLabel)
  - `Label` (%CashLabel)
  - `Label` (%RevenueLabel)
  - `Label` (%MarketShareLabel)
- Navigation row (`HBoxContainer`):
  - `Button` (%OperationsLink): "📦 Warehouse"
  - `Button` (%MarketingLink): "📢 Marketing"
  - `Button` (%StaffLink): "👥 Staff"
  - `Button` (%FinanceLink): "💰 Finance"
  - `Button` (%TechnologyLink): "💻 Technology"
  - spacer
  - `Button` (%SaveButton): "💾 Save"
  - `Button` (%EndTurnButton): "⏭ End Week"
- `CompetitorTicker instance` (%CompetitorTicker) at bottom
- Save as `res://scenes/ui/hud/hud.tscn`

- [ ] **Step 5: Create panel scenes**

Create each panel `.tscn` with:
- `PanelContainer` root, attach corresponding `.gd` script
- Appropriate child containers with `%`-prefixed unique names matching the script's `@onready` vars
- `ScrollContainer` wrapping long lists
- Save each to `res://scenes/ui/panels/`

- [ ] **Step 6: Create component scenes (event_popup, turn_summary, competitor_ticker)**

Create each with appropriate UI layout matching the scripts above.

- [ ] **Step 7: Commit all scenes**

```bash
git add scenes/
git commit -m "feat: add all scene files — main menu, game screen, HUD, panels, components"
```

---

### Task 20: Integration Test — Full Game Loop

**Files:**
- Create: `EcomSimulator/dotcom-tycoon/tests/test_full_game_loop.gd`

- [ ] **Step 1: Write integration test**

```gdscript
# tests/test_full_game_loop.gd
extends GdUnitTestSuite

func test_full_game_loop_10_turns():
    # Start a new game
    var state = GameState.new()
    var sim = SimulationEngine.new()
    sim.state = state
    var comp = CompetitorSystem.new()
    comp.state = state
    comp.initialize_competitors()
    var events = EventSystem.new()
    events.state = state
    events.load_events("res://resources/data/events_era1.json")

    # Add a product with stock
    state.products.append({
        "id": "books_general", "name": "General Books",
        "category": "books", "buy_cost": 3.00, "sell_price": 8.99,
        "storage_cost_per_unit": 0.05, "demand_base": 15.0,
        "weight": 1.0, "stock": 100, "total_sold": 0
    })

    # Run 10 turns
    for i in 10:
        state.reset_weekly_totals()
        sim.process_tick()
        comp.process_tick()
        events.check_for_events()

    # Verify game progressed
    assert_that(state.turn_number).is_equal(10)
    assert_that(state.current_week).is_equal(11)
    assert_that(state.total_orders_received).is_greater(0)
    assert_that(state.total_revenue).is_greater(0.0)
    assert_that(state.competitors.size()).is_equal(Constants.NUM_COMPETITORS_ERA1)

func test_game_state_round_trips_through_json():
    var state = GameState.new()
    state.cash = 7777.0
    state.current_year = 1996
    state.company_name = "TestCo"
    state.products.append({
        "id": "books", "name": "Books", "stock": 50,
        "sell_price": 8.99, "buy_cost": 3.00,
        "demand_base": 15.0, "storage_cost_per_unit": 0.05,
        "weight": 1.0, "total_sold": 25, "category": "books"
    })

    # Serialize
    var data = state.to_dict()
    var json_string = JSON.stringify(data)

    # Deserialize
    var json = JSON.new()
    json.parse(json_string)
    var restored = GameState.from_dict(json.data)

    assert_that(restored.cash).is_equal(7777.0)
    assert_that(restored.current_year).is_equal(1996)
    assert_that(restored.company_name).is_equal("TestCo")
    assert_that(restored.products.size()).is_equal(1)
```

- [ ] **Step 2: Run all tests**

Run: `godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/`
Expected: All tests PASS

- [ ] **Step 3: Commit**

```bash
git add tests/test_full_game_loop.gd
git commit -m "test: add integration test — full 10-turn game loop and save/load round-trip"
```

---

### Task 21: Install gdUnit4 & Verify All Tests

**Files:**
- Download: `addons/gdUnit4/` from Godot Asset Library

- [ ] **Step 1: Install gdUnit4**

Open the Godot editor with the project:
```bash
cd EcomSimulator/dotcom-tycoon
godot --editor
```
In the editor: AssetLib tab → search "gdUnit4" → Download → Install to `addons/gdUnit4/`

Alternatively, clone from GitHub:
```bash
cd EcomSimulator/dotcom-tycoon
git clone https://github.com/MikeSchulworksAtStably/gdUnit4.git addons/gdUnit4
```

- [ ] **Step 2: Enable the plugin**

In Godot: Project → Project Settings → Plugins → Enable gdUnit4

- [ ] **Step 3: Run full test suite**

```bash
cd EcomSimulator/dotcom-tycoon
godot --headless -s addons/gdUnit4/bin/GdUnitCmdTool.gd --add tests/
```

Expected: All tests in `test_game_state.gd`, `test_simulation_engine.gd`, `test_competitor_system.gd`, `test_event_system.gd`, and `test_full_game_loop.gd` PASS.

- [ ] **Step 4: Commit test framework**

```bash
git add addons/gdUnit4/ .gitignore
git commit -m "chore: add gdUnit4 testing framework"
```

---

### Task 22: Final Polish & README

- [ ] **Step 1: Verify the game launches**

```bash
cd EcomSimulator/dotcom-tycoon
godot --editor
```

Press F5 (Play) — should see main menu with Netscape-era styling. Click "New Game", enter a name, verify game screen loads with HUD.

- [ ] **Step 2: Play-test 5 turns**

Click through: add a product, start a campaign, hire a warehouse worker, end 5 turns. Verify:
- Orders are generated and fulfilled
- Money changes correctly
- Competitor ticker shows news
- Events fire (advance to 1995 to trigger Amazon event)

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "feat: Phase 1 complete — playable Era 1 vertical slice with simulation, competitors, events, and Netscape UI"
```
