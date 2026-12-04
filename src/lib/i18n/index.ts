// src/lib/i18n/index.ts

export type Translations = {
  nav: {
    calendar: string
    weekPlanner: string
    recipes: string
    shopping: string
    tasks: string
    thoughts: string
    heating: string
    settings: string
    signOut: string
  }
  home: {
    welcomeTitle: string
    welcomeSubtitle: string
    signInWithGoogle: string
    or: string
    username: string
    password: string
    signingIn: string
    signIn: string
    invalidCredentials: string
    goodMorning: string
    goodAfternoon: string
    goodEvening: string
    tasksThisWeek: string
    allTasks: string
    noWeekYet: string
    goToWeekPlanning: string
    previous: string
    next: string
  }
  week: {
    title: string
    planNextWeek: string
    calendarLink: string
    planning: string
    noWeeksYet: string
    generateShopping: string
  }
  weekBlock: {
    weather: string
    events: string
    location: string
    lunch: string
    dinner: string
    allDay: string
    locationOffice: string
    locationHome: string
    locationNotSet: string
    locationAway: string
    lunchPlaceholder: string
    dinnerPlaceholder: string
    notiz: string
    notizPlaceholder: string
    dayView: string
    threeDayView: string
    weekView: string
    addToShoppingList: string
    adding: string
    close: string
    withUs: string
    withMona: string
    searchMeals: string
    viewRecipe: string
  }
  calendar: {
    title: string
    signInRequired: string
    today: string
    updating: string
    showLabel: string
    filterCustody: string
    filterGoogle: string
    filterImported: string
    noCalendarsSelected: string
    goToSettings: string
    toChooseCalendars: string
    couldNotLoad: string
    retry: string
    close: string
    allDay: string
    custodyModalTitle: string
    firstNight: string
    sleepsAt: string
    withUs: string
    elsewhere: string
    recurring: string
    pattern: string
    patternAlternatingWeeks: string
    patternSplit43: string
    alternatingWeeks: string
    split43Description: string
    until: string
    weeksOfSchedulePrefix: string
    weeksOfScheduleSuffix: string
    conflictWarning: string
    cancel: string
    overwrite: string
    saveSchedule: string
  }
  meals: {
    addToShopping: string
    addingToShopping: string
    addedToShopping: string
    nothingToAdd: string
    openShoppingList: string
    addToShoppingFailed: string
    copyLink: string
    linkCopied: string
    title: string
    newRecipe: string
    backLink: string
    allTypes: string
    allDiets: string
    typeMeal: string
    typeSnack: string
    typeDrink: string
    typeBaked: string
    typeAufstrich: string
    dietMeat: string
    dietFish: string
    dietVegetarian: string
    officeFilter: string
    quickFilter: string
    favoritesFilter: string
    noRecipesMatch: string
    noRecipesYet: string
    aiImport: string
    photoImport: string
    nameLabel: string
    typeLabel: string
    dietLabel: string
    servingsLabel: string
    officeLabel: string
    quickLabel: string
    notesLabel: string
    notesPlaceholder: string
    sourceLabel: string
    sourcePlaceholder: string
    ingredientsLabel: string
    stepsLabel: string
    preparationSteps: string
    ingredientsHint: string
    stepsHint: string
    saveRecipe: string
    savingRecipe: string
    addPhoto: string
    uploading: string
    change: string
    remove: string
    insertRecipeOrUrl: string
    import: string
    importing: string
    notFound: string
    deleting: string
    deleteConfirm: string
    delete: string
    notesEmptyPrompt: string
    sourceEmptyPrompt: string
    ingredientsEmptyPrompt: string
    stepsEmptyPrompt: string
    batchHint: string
    batchItemsDetected: string
    importAll: string
    goToRecipes: string
    batchImporting: string
    batchDoneAll: string
    batchDoneMixed: string
    batchDropzoneHint: string
    select: string
    cancel: string
    clearFilters: string
    searchPlaceholder: string
    apply: string
    saving: string
  }
  taskModal: {
    editTitle: string
    newTitle: string
    nameLabel: string
    namePlaceholder: string
    descriptionLabel: string
    descriptionPlaceholder: string
    dueDateLabel: string
    assigneesLabel: string
    nameRequired: string
    dueDateRequired: string
    failedDelete: string
    failedSave: string
    deleting: string
    delete: string
    cancel: string
    saving: string
    save: string
    deleteConfirm: string
  }
  tasks: {
    title: string
    newTask: string
    overdue: string
    thisWeek: string
    later: string
    done: string
    allMembers: string
    showCompleted: string
    noOpenTasks: string
    noTasksYet: string
    noTasksDue: string
    noTasksMatch: string
    taskNamePlaceholder: string
    descriptionPlaceholder: string
    dueDateLabel: string
    assigneesLabel: string
    nameRequired: string
    dueDateRequired: string
    deleteTask: string
    deleting: string
  }
  thoughts: {
    title: string
    subtitle: string
    privateHint: string
    placeholder: string
    send: string
    sending: string
    sendHint: string
    voiceStart: string
    voiceStop: string
    voiceDenied: string
    voiceFailed: string
    added: string
    failed: string
    all: string
    showCompleted: string
    empty: string
    emptyDone: string
    done: string
    overdue: string
    editTitle: string
    titleLabel: string
    noteLabel: string
    categoryLabel: string
    dueDateLabel: string
    save: string
    cancel: string
    delete: string
    titleRequired: string
    quickAdd: string
    quickTitle: string
    viewAll: string
    aboutTitle: string
    aboutEmpty: string
    aboutHint: string
    aboutPlaceholder: string
    aboutSaving: string
    aboutSaved: string
    manageCategories: string
    categoriesTitle: string
    categoriesHint: string
    categoryNamePlaceholder: string
    categoryDescriptionPlaceholder: string
    addCategory: string
    categoryExists: string
    deleteCategoryConfirm: string
    emptyCategory: string
    close: string
  }
  shopping: {
    title: string
    qty: string
    addItemPlaceholder: string
    add: string
    noItems: string
    other: string
    editItem: string
    itemName: string
    category: string
    save: string
    cancel: string
    failedToSave: string
    tags: string
    note: string
    notePlaceholder: string
    allItems: string
    noItemsWithTag: string
    removeItem: string
    clearList: string
    failedToAdd: string
    offlineNotice: string
    tagOnlyHint: string
    tagHiddenHint: string
    showRecipeNotes: string
    hideRecipeNotes: string
    pendingSync: string
    // Display names for the built-in categories, keyed by the English name stored in the DB
    defaultCategories: Record<string, string>
  }
  onboarding: {
    welcomeTitle: string
    welcomeSubtitle: string
    createFamilyLabel: string
    createFamilyDesc: string
    joinFamilyLabel: string
    joinFamilyDesc: string
    back: string
    createTitle: string
    createSubtitle: string
    familyNameLabel: string
    optional: string
    familyNamePlaceholder: string
    homeCityLabel: string
    cityPlaceholder: string
    cityHint: string
    creating: string
    createButton: string
    joinTitle: string
    joinSubtitle: string
    joinCodeLabel: string
    joining: string
    joinButton: string
    isReady: string
    shareCodeSubtitle: string
    codeHint: string
    goHome: string
    errorInvalidCode: string
    errorGeneric: string
  }
  settings: {
    featuresTitle: string
    featuresDesc: string
    featuresOnlyAdmins: string
    featureHeating: string
    featureHeatingHint: string
    featureCustody: string
    featureCustodyHint: string
    calendarTitleLabel: string
    calendarTitleHint: string
    featuresSave: string
    featuresSaving: string
    featuresSaved: string
    featuresSaveFailed: string
    title: string
    lastRelease: string
    profile: string
    googleCalendar: string
    location: string
    family: string
    shopping: string
    integrations: string
    language: string
    appearance: string
    appearanceDesc: string
    themeLight: string
    themeDark: string
    themeSystem: string
    profileDesc: string
    profileNameLabel: string
    profileNamePlaceholder: string
    locationDesc: string
    homeCityLabel: string
    homeCityPlaceholder: string
    save: string
    saving: string
    saved: string
    cancel: string
    loading: string
    loadingCalendars: string
    retry: string
    remove: string
    confirmQuestion: string
    generate: string
    generating: string
    addCalendar: string
    adding: string
    calendarImport: string
    importedCalendarsTitle: string
    importedCalendarsDesc: string
    noImportedCalendars: string
    noGoogleCalendars: string
    googleCalendarDesc: string
    colorLabel: string
    calendarNamePlaceholder: string
    familyNameLabel: string
    familyNamePlaceholder: string
    joinCodeLabel: string
    joinCodeDesc: string
    membersTitle: string
    membersDesc: string
    addMember: string
    addMemberTitle: string
    resetPassword: string
    deactivate: string
    activate: string
    you: string
    categoriesTitle: string
    blacklistTitle: string
    blacklistDesc: string
    rename: string
    add: string
    newCategoryPlaceholder: string
    newTermPlaceholder: string
    languageTitle: string
    languageDesc: string
    chooseLanguage: string
    roleMember: string
    roleParent: string
    roleAdmin: string
    newPasswordPlaceholder: string
    creating: string
    nameLabel: string
    usernameLabel: string
    passwordLabel: string
    failedSave: string
    failedSaveRetry: string
    minChars: string
    copyCode: string
    apiTokensTitle: string
    apiTokensDesc: string
    mcpEndpointLabel: string
    apiTokenCreated: string
    mcpSetupLabel: string
    connectorSetupLabel: string
    apiTokenNamePlaceholder: string
    createToken: string
    revoke: string
    lastUsed: string
    neverUsed: string
    noApiTokens: string
    copy: string
  }
  heating: {
    disabled: string
    enableInSettings: string
    section: string
    title: string
    desc: string
    sgtinLabel: string
    sgtinHint: string
    pinLabel: string
    pinHint: string
    connect: string
    connecting: string
    pressButtonTitle: string
    pressButtonHint: string
    timeLeft: string
    cancel: string
    connectedTo: string
    disconnect: string
    confirmDisconnect: string
    disconnectHint: string
    errInvalidSgtin: string
    errInvalidPin: string
    errLocked: string
    errUnreachable: string
    errThrottled: string
    errNotAuthorized: string
    errExpired: string
    errUnknown: string
    target: string
    humidity: string
    windowOpen: string
    lowBattery: string
    modeAuto: string
    modeManual: string
    modeEco: string
    boost: string
    noRooms: string
    loadFailed: string
    thermostats: string
    pageTitle: string
    connection: string
    goToSettings: string
    notConnected: string
    statusOnline: string
    statusOffline: string
    statusError: string
    statusPairing: string
    statusDisconnected: string
    offlineHint: string
    current: string
    mode: string
    valve: string
    autoHint: string
    schedule: string
    weekPlan: string
    profileFallback: string
    scheduleReadOnly: string
    scheduleHint: string
    scheduleInactive: string
    nextSwitch: string
    noSwitch: string
    scheduleFailed: string
    today: string
    tomorrow: string
    allDay: string
    otherwise: string
  }
  heatingAuto: {
    title: string
    desc: string
    enabled: string
    baseTemperature: string
    time: string
    rulesTitle: string
    rulesHint: string
    ruleNone: string
    ruleWorkAway: string
    ruleChildAway: string
    noThermostat: string
    roomsUnavailable: string
    save: string
    saving: string
    saved: string
    saveFailed: string
    startsTomorrow: string
    previewTitle: string
    today: string
    tomorrow: string
    stateAway: string
    statePresent: string
    stateUnset: string
    unsavedHint: string
    runNow: string
    running: string
    lastRun: string
    never: string
    triggerSchedule: string
    triggerManual: string
    runFailed: string
    noRules: string
    outcomeLowered: string
    outcomeFailed: string
    reasonUNSET: string
    reasonPRESENT: string
    reasonROOM_MISSING: string
    reasonNO_THERMOSTAT: string
    reasonNOT_AUTO: string
    reasonBOOST: string
    reasonALREADY_LOW: string
  }
  assistant: {
    title: string
    open: string
    close: string
    newChat: string
    history: string
    back: string
    noHistory: string
    historyHint: string
    placeholder: string
    send: string
    stop: string
    greeting: string
    suggestion1: string
    suggestion2: string
    suggestion3: string
    suggestion4: string
    thinking: string
    confirmTitle: string
    confirm: string
    cancel: string
    declined: string
    errNotConfigured: string
    errNoCredits: string
    errRateLimited: string
    errFailed: string
    retry: string
    recordStart: string
    recordStop: string
    transcribing: string
    errVoice: string
    errVoiceModel: string
    errMic: string
    tools: Record<string, string>
  }
}

const en: Translations = {
  nav: {
    calendar: "Calendar",
    weekPlanner: "Week Planner",
    recipes: "Recipes",
    shopping: "Shopping",
    tasks: "Tasks",
    thoughts: "Thoughts",
    heating: "Heating",
    settings: "Settings",
    signOut: "Sign out",
  },
  home: {
    welcomeTitle: "Welcome to YourKieke",
    welcomeSubtitle: "Your shared family management hub.",
    signInWithGoogle: "Sign in with Google",
    or: "or",
    username: "Username",
    password: "Password",
    signingIn: "Signing in…",
    signIn: "Sign in",
    invalidCredentials: "Invalid username or password",
    goodMorning: "Good morning",
    goodAfternoon: "Good afternoon",
    goodEvening: "Good evening",
    tasksThisWeek: "Tasks this week",
    allTasks: "→ All tasks",
    noWeekYet: "No plan for this week yet.",
    goToWeekPlanning: "Go to week planning →",
    previous: "Previous",
    next: "Next",
  },
  week: {
    title: "Week Planner",
    planNextWeek: "next week",
    calendarLink: "Family calendar",
    planning: "Planning…",
    noWeeksYet: "No weeks planned yet. Click \"+ next week\" to get started.",
    generateShopping: "Generate shopping list",
  },
  weekBlock: {
    weather: "Weather",
    events: "Events",
    location: "Location",
    lunch: "Lunch",
    dinner: "Dinner",
    allDay: "All-Day",
    locationOffice: "Office",
    locationHome: "Home",
    locationNotSet: "Not set",
    locationAway: "Away (trip)",
    lunchPlaceholder: "Lunch… (type / to search)",
    dinnerPlaceholder: "Dinner… (type / to search)",
    notiz: "Note",
    notizPlaceholder: "Note…",
    dayView: "Day",
    threeDayView: "3 Days",
    weekView: "Week",
    addToShoppingList: "Add to shopping list",
    adding: "Adding…",
    close: "Close",
    withUs: "With us",
    withMona: "With Mona",
    searchMeals: "Search meals…",
    viewRecipe: "View recipe",
  },
  calendar: {
    title: "Calendar",
    signInRequired: "Please sign in to view the calendar.",
    today: "Today",
    updating: "Updating…",
    showLabel: "Show:",
    filterCustody: "Custody",
    filterGoogle: "Google Calendars",
    filterImported: "Imported",
    noCalendarsSelected: "No Google calendars selected.",
    goToSettings: "Go to Settings →",
    toChooseCalendars: "to choose which calendars to sync.",
    couldNotLoad: "Could not load Google Calendar events:",
    retry: "Retry",
    close: "Close",
    allDay: "All day",
    custodyModalTitle: "Add Custody Schedule",
    firstNight: "First night",
    sleepsAt: "Emilia sleeps at",
    withUs: "With us",
    elsewhere: "Elsewhere",
    recurring: "Recurring",
    pattern: "Pattern",
    patternAlternatingWeeks: "Alternating weeks",
    patternSplit43: "4/3 split",
    alternatingWeeks: "Alternating weeks · switches on Sunday",
    split43Description: "4/3 split · with us Sunday–Tuesday, with Mona Wednesday–Saturday, every week",
    until: "Until",
    weeksOfSchedulePrefix: "Creates ~",
    weeksOfScheduleSuffix: "weeks of schedule entries",
    conflictWarning: "There are already entries for these dates. Submit again to overwrite them.",
    cancel: "Cancel",
    overwrite: "Overwrite",
    saveSchedule: "Save Schedule",
  },
  meals: {
    addToShopping: "Add to shopping list",
    addingToShopping: "Adding…",
    addedToShopping: "{n} ingredients added to the shopping list.",
    nothingToAdd: "Everything is already on the shopping list.",
    openShoppingList: "Open shopping list",
    addToShoppingFailed: "Couldn't add to the shopping list",
    copyLink: "Copy link to this recipe",
    linkCopied: "Link copied",
    title: "Recipes",
    newRecipe: "New Recipe",
    backLink: "Recipes",
    allTypes: "All types",
    allDiets: "All diets",
    typeMeal: "Meal",
    typeSnack: "Snack",
    typeDrink: "Drink",
    typeBaked: "Baked",
    typeAufstrich: "Spread",
    dietMeat: "Meat",
    dietFish: "Fish",
    dietVegetarian: "Vegetarian",
    officeFilter: "Office",
    quickFilter: "30min",
    favoritesFilter: "★ Favourites",
    noRecipesMatch: "No recipes match filters.",
    noRecipesYet: "No recipes yet. Add your first recipe.",
    aiImport: "AI Import",
    photoImport: "Photo / PDF import",
    nameLabel: "Name *",
    typeLabel: "Type",
    dietLabel: "Diet",
    servingsLabel: "Servings",
    officeLabel: "Office",
    quickLabel: "Quick",
    notesLabel: "Notes",
    notesPlaceholder: "Any notes…",
    sourceLabel: "Source",
    sourcePlaceholder: "URL or book / person name",
    ingredientsLabel: "Ingredients",
    stepsLabel: "Steps",
    preparationSteps: "Preparation Steps",
    ingredientsHint: "One ingredient per line.",
    stepsHint: "One step per line.",
    saveRecipe: "Save Recipe",
    savingRecipe: "Saving…",
    addPhoto: "Add a photo",
    uploading: "Uploading…",
    change: "Change",
    remove: "Remove",
    insertRecipeOrUrl: "Insert recipe or URL here",
    import: "Import",
    importing: "Importing…",
    notFound: "Recipe not found.",
    deleting: "Deleting…",
    deleteConfirm: "Sure? Click to confirm",
    delete: "Delete",
    notesEmptyPrompt: "Click to add notes…",
    sourceEmptyPrompt: "Click to add source…",
    ingredientsEmptyPrompt: "Click to add ingredients…",
    stepsEmptyPrompt: "Click to add steps…",
    batchHint: "Several recipes? Put one link per line, or separate recipe texts with a line of ---",
    batchItemsDetected: "{n} recipes detected",
    importAll: "Import all",
    goToRecipes: "Go to recipes",
    batchImporting: "Importing… {current} / {total}",
    batchDoneAll: "All {total} imported",
    batchDoneMixed: "{imported} imported, {failed} failed",
    batchDropzoneHint: "Drop images or PDFs here or click to choose",
    select: "Select",
    cancel: "Cancel",
    clearFilters: "Clear",
    searchPlaceholder: "Search recipes…",
    apply: "Apply",
    saving: "Saving…",
  },
  taskModal: {
    editTitle: "Edit task",
    newTitle: "New task",
    nameLabel: "Name *",
    namePlaceholder: "Task name",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Optional details…",
    dueDateLabel: "Due date *",
    assigneesLabel: "Assignees",
    nameRequired: "Name is required",
    dueDateRequired: "Due date is required",
    failedDelete: "Failed to delete",
    failedSave: "Failed to save",
    deleting: "Deleting…",
    delete: "Delete",
    cancel: "Cancel",
    saving: "Saving…",
    save: "Save",
    deleteConfirm: "Delete this task?",
  },
  tasks: {
    title: "Tasks",
    newTask: "New task",
    overdue: "Overdue",
    thisWeek: "This week",
    later: "Later",
    done: "Done",
    allMembers: "All members",
    showCompleted: "Show completed",
    noOpenTasks: "No open tasks.",
    noTasksYet: "No tasks yet. Create one to get started.",
    noTasksDue: "No tasks due this week or overdue.",
    noTasksMatch: "No tasks match this filter.",
    taskNamePlaceholder: "Task name…",
    descriptionPlaceholder: "Optional details…",
    dueDateLabel: "Due date",
    assigneesLabel: "Assignees",
    nameRequired: "Name is required.",
    dueDateRequired: "Due date is required.",
    deleteTask: "Delete",
    deleting: "Deleting…",
  },
  thoughts: {
    title: "My thoughts",
    subtitle: "Dump whatever is on your mind.",
    privateHint: "Only you can see this list.",
    placeholder: "e.g. call the dentist tomorrow, idea for Mia's birthday: climbing hall, renew passport by end of month…",
    send: "Send",
    sending: "Sorting…",
    sendHint: "Ctrl+Enter to send",
    voiceStart: "Start voice input",
    voiceStop: "Stop voice input",
    voiceDenied: "Microphone access was blocked. Allow it in your browser settings.",
    voiceFailed: "Voice input failed. Please try again.",
    added: "Added {n}:",
    failed: "Couldn't save that. Please try again.",
    all: "All",
    showCompleted: "Show completed",
    empty: "Nothing here — your head is clear.",
    emptyDone: "Nothing completed yet.",
    done: "Done",
    overdue: "Overdue",
    editTitle: "Edit item",
    titleLabel: "Title",
    noteLabel: "Note",
    categoryLabel: "Category",
    dueDateLabel: "Due date",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    titleRequired: "Title is required",
    quickAdd: "New thought",
    quickTitle: "New thought",
    viewAll: "Open my thoughts",
    aboutTitle: "About me",
    aboutEmpty: "Tell the assistant who you are — it will file your thoughts better.",
    aboutHint: "Private, only for you and your assistant. Write freely: who you are, work, hobbies, routines, friends and family. Tip: write birth years instead of ages (\"Mia (2016)\") so they stay correct. Your family members, city and the birthdays saved in the calendar are included automatically.",
    aboutPlaceholder: "e.g. I'm Alex, product manager, working from home Mon/Fri. Wife Anna (1985), kids Mia (2016) and Leo (2019) — Mia has swimming on Tuesdays. Best friends: Jonas (Berlin), Sarah. I like running and cooking, and I'm renovating the bathroom. Dentist: Dr. Weber.",
    aboutSaving: "Saving…",
    aboutSaved: "Saved",
    manageCategories: "Categories",
    categoriesTitle: "Categories & projects",
    categoriesHint: "Every new thought is filed into one of these. A short description of what belongs in a category helps the assistant get it right.",
    categoryNamePlaceholder: "New category or project, e.g. Ultra running",
    categoryDescriptionPlaceholder: "What belongs here? e.g. races, training, gear, nutrition",
    addCategory: "Add",
    categoryExists: "This category already exists",
    deleteCategoryConfirm: "Delete \"{name}\"? Its {n} open item(s) move to Inbox.",
    emptyCategory: "Nothing here yet — drag items here.",
    close: "Close",
  },
  shopping: {
    title: "Shopping List",
    qty: "Qty",
    addItemPlaceholder: "Add item…",
    add: "Add",
    noItems: "No items yet. Add something above.",
    other: "Other",
    editItem: "Edit item",
    itemName: "Item",
    category: "Category",
    save: "Save",
    cancel: "Cancel",
    failedToSave: "Failed to save item",
    tags: "Tags",
    note: "Note",
    notePlaceholder: "e.g. for which recipe",
    allItems: "All",
    noItemsWithTag: "No items with this tag.",
    removeItem: "Remove item",
    clearList: "Clear list",
    failedToAdd: "Failed to add item",
    offlineNotice: "You're offline — showing the saved list. Changes stay on this device and sync automatically.",
    pendingSync: "{n} change(s) waiting to sync",
    tagOnlyHint: "Only {tag} items — tap again to hide them",
    tagHiddenHint: "{tag} items hidden — tap to show them again",
    showRecipeNotes: "Show which recipes need the items",
    hideRecipeNotes: "Hide which recipes need the items",
    defaultCategories: {
      "Fruit/Vegetables": "Fruit & Vegetables",
      "Meat": "Meat",
      "Fish": "Fish",
      "Milk Products": "Dairy",
      "Bread": "Bread",
      "Canned, Glass": "Canned & Jarred",
      "Condiments": "Condiments",
      "Sauces": "Sauces",
      "Frozen": "Frozen",
      "Nuts/Snacks": "Nuts & Snacks",
      "Drinks": "Drinks",
    },
  },
  onboarding: {
    welcomeTitle: "Welcome to YourKieke",
    welcomeSubtitle: "Do you want to create a new family or join an existing one?",
    createFamilyLabel: "Create a family",
    createFamilyDesc: "Set up a new family space and invite members",
    joinFamilyLabel: "Join a family",
    joinFamilyDesc: "Enter a join code shared by a family member",
    back: "← Back",
    createTitle: "Create your family",
    createSubtitle: "Give your family a name and set your home location.",
    familyNameLabel: "Family name",
    optional: "(optional)",
    familyNamePlaceholder: "e.g. The Smiths",
    homeCityLabel: "Home city",
    cityPlaceholder: "e.g. Berlin",
    cityHint: "Used for weather on the home screen.",
    creating: "Creating…",
    createButton: "Create family",
    joinTitle: "Join a family",
    joinSubtitle: "Enter the 10-digit code shared with you by your family.",
    joinCodeLabel: "Join code",
    joining: "Joining…",
    joinButton: "Join family",
    isReady: "is ready",
    shareCodeSubtitle: "Share this code with your family members so they can join.",
    codeHint: "Anyone with this code can join your family. You can also find it later in Settings.",
    goHome: "Go to home →",
    errorInvalidCode: "That code doesn't match any family. Check for typos.",
    errorGeneric: "Something went wrong. Please try again.",
  },
  settings: {
    featuresTitle: "Features",
    featuresDesc: "Switch optional modules on or off for your whole family.",
    featuresOnlyAdmins: "Only admins and parents can change these.",
    featureHeating: "Heating (Homematic IP)",
    featureHeatingHint: "Heating page, status icon, smart schedule and heating control in the assistant.",
    featureCustody: "Shared custody",
    featureCustodyHint: "Plan which days a child is with you or at the other parent's: row in the week planner, entries in the calendar, heating rule.",
    calendarTitleLabel: "Calendar name",
    calendarTitleHint: "Shown as the calendar link in the week planner.",
    featuresSave: "Save",
    featuresSaving: "Saving…",
    featuresSaved: "Saved",
    featuresSaveFailed: "Couldn't save.",
    title: "Settings",
    lastRelease: "Last release",
    profile: "Profile",
    googleCalendar: "Google Calendar",
    location: "Location",
    family: "Family",
    shopping: "Shopping",
    integrations: "Integrations",
    language: "Language",
    appearance: "Appearance",
    appearanceDesc: "Choose how the app looks.",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    profileDesc: "Your display name shown in the app.",
    profileNameLabel: "Name",
    profileNamePlaceholder: "Your name",
    locationDesc: "Your home city is used to show weather on the home screen.",
    homeCityLabel: "Home city",
    homeCityPlaceholder: "e.g. Berlin",
    save: "Save",
    saving: "Saving…",
    saved: "Saved!",
    cancel: "Cancel",
    loading: "Loading…",
    loadingCalendars: "Loading calendars…",
    retry: "Retry",
    remove: "Remove",
    confirmQuestion: "Confirm?",
    generate: "Generate",
    generating: "Generating…",
    addCalendar: "Add calendar",
    adding: "Adding…",
    calendarImport: "Import",
    importedCalendarsTitle: "Imported Calendars (iCal)",
    importedCalendarsDesc: "Add any calendar via its .ics URL — Google Calendar, Outlook, public feeds, etc.",
    noImportedCalendars: "No imported calendars yet.",
    noGoogleCalendars: "No Google calendars found in your account.",
    googleCalendarDesc: "Choose which of your Google Calendars to sync with YourKieke.",
    colorLabel: "Color",
    calendarNamePlaceholder: "Calendar name",
    familyNameLabel: "Family name",
    familyNamePlaceholder: "My Family",
    joinCodeLabel: "Join code",
    joinCodeDesc: "Share with family members to invite them.",
    membersTitle: "Members",
    membersDesc: "Admins can change roles and activate or deactivate accounts.",
    addMember: "+ Add Member",
    addMemberTitle: "Add Member",
    resetPassword: "Reset password",
    deactivate: "Deactivate",
    activate: "Activate",
    you: "you",
    categoriesTitle: "Categories",
    blacklistTitle: "Blacklist",
    blacklistDesc: "Terms excluded from auto-suggestions.",
    rename: "Rename",
    add: "Add",
    newCategoryPlaceholder: "New category…",
    newTermPlaceholder: "New term…",
    languageTitle: "Language",
    languageDesc: "Choose the display language for the app.",
    chooseLanguage: "Language",
    roleMember: "Member",
    roleParent: "Parent",
    roleAdmin: "Admin",
    newPasswordPlaceholder: "New password (min 8)",
    creating: "Creating…",
    nameLabel: "Name",
    usernameLabel: "Username",
    passwordLabel: "Password",
    failedSave: "Failed to save.",
    failedSaveRetry: "Failed to save. Please try again.",
    minChars: "Min. 8 characters",
    copyCode: "Copy code",
    apiTokensTitle: "Connect Claude (MCP)",
    apiTokensDesc: "Create a personal token so Claude can use Kieke through the MCP endpoint below: read and plan the week (meals, notes, work locations), search, upload and edit recipes, see the calendar, manage family tasks and the shopping list, control the heating and keep your private todos. Each token acts as you — your private todos stay yours.",
    mcpEndpointLabel: "MCP endpoint",
    apiTokenCreated: "New token — copy it now, it won't be shown again",
    mcpSetupLabel: "Add it to Claude Code with:",
    connectorSetupLabel: "For claude.ai and the Claude apps, add a custom connector (Settings → Connectors) with this URL:",
    apiTokenNamePlaceholder: "Token name, e.g. Claude Code",
    createToken: "Create token",
    revoke: "Revoke",
    lastUsed: "last used",
    neverUsed: "never used",
    noApiTokens: "No tokens yet.",
    copy: "Copy",
  },
  heating: {
    disabled: "Heating is switched off for your family.",
    enableInSettings: "Switch on in settings",
    section: "Heating",
    title: "Homematic IP heating",
    desc: "Connect your Homematic IP Access Point so you can see and change room temperatures in Kieke.",
    sgtinLabel: "Access Point ID (SGTIN)",
    sgtinHint: "Printed on the sticker on the back of the Access Point, e.g. 3014-F711-A000-…",
    pinLabel: "System PIN",
    pinHint: "Only if you set one in the Homematic IP app.",
    connect: "Connect",
    connecting: "Connecting…",
    pressButtonTitle: "Now press the blue button on your Access Point",
    pressButtonHint: "Kieke is waiting for the button press and continues automatically.",
    timeLeft: "Time left",
    cancel: "Cancel",
    connectedTo: "Connected to Access Point",
    disconnect: "Disconnect",
    confirmDisconnect: "Disconnect?",
    disconnectHint: "Kieke forgets the access token. Your thermostats and schedules stay unchanged.",
    errInvalidSgtin: "That doesn't look like an SGTIN. It has 24 characters (letters A–F and digits).",
    errInvalidPin: "The PIN is wrong.",
    errLocked: "The Access Point is locked. Wait a moment and try again.",
    errUnreachable: "The Homematic IP cloud is not reachable right now.",
    errThrottled: "Too many requests to the Homematic IP cloud. Try again in a minute.",
    errNotAuthorized: "Homematic IP rejected the access token. Please disconnect and connect again.",
    errExpired: "The time for pressing the button ran out. Check the Access Point ID and start again.",
    errUnknown: "Something went wrong. Please try again.",
    target: "Target",
    humidity: "Humidity",
    windowOpen: "Window open",
    lowBattery: "Battery low",
    modeAuto: "Auto",
    modeManual: "Manual",
    modeEco: "Eco",
    boost: "Boost",
    noRooms: "No heating rooms found in Homematic IP.",
    loadFailed: "Couldn't load the heating right now.",
    thermostats: "thermostats",
    pageTitle: "Heating",
    connection: "Connection",
    goToSettings: "Connect in settings",
    notConnected: "Connect your Homematic IP Access Point to see and control the heating here.",
    statusOnline: "Access Point connected",
    statusOffline: "Access Point offline",
    statusError: "Heating not reachable",
    statusPairing: "Pairing in progress – press the blue button on the Access Point.",
    statusDisconnected: "Heating not connected",
    offlineHint: "The Access Point is not connected to the Homematic IP cloud right now. Values may be outdated and changes won't reach the thermostats.",
    current: "Current",
    mode: "Mode",
    valve: "Valve",
    autoHint: "In Auto mode a new target temperature lasts until the next switching point of the heating schedule.",
    schedule: "Schedule",
    weekPlan: "Week plan",
    profileFallback: "Profile {n}",
    scheduleReadOnly: "Edit in the Homematic IP app",
    scheduleHint: "Heating schedules are read from Homematic IP and can only be changed in the Homematic IP app.",
    scheduleInactive: "Schedule paused – not in Auto mode",
    nextSwitch: "{when} at {time} → {temp}",
    noSwitch: "Same temperature all week",
    scheduleFailed: "Couldn't read the heating schedule from Homematic IP.",
    today: "Today",
    tomorrow: "Tomorrow",
    allDay: "All day",
    otherwise: "otherwise",
  },
  heatingAuto: {
    title: "Smart schedule",
    desc: "Every morning Kieke lowers rooms whose people aren't home that day, based on the week planner. The room stays in Auto mode: the lower target lasts until the room's next switching point, then the Homematic week plan takes over again. Changing the temperature on the device or in the app always wins.",
    enabled: "Active",
    baseTemperature: "Base temperature",
    time: "Time",
    rulesTitle: "Rooms",
    rulesHint: "When nothing is entered in the week planner for that day, the room is left alone. So are rooms in Manual or Eco mode, with boost on, or already at or below the base temperature.",
    ruleNone: "Don't lower",
    ruleWorkAway: "{name} not working from home",
    ruleChildAway: "{name} not with us",
    noThermostat: "no thermostat connected",
    roomsUnavailable: "Couldn't load the rooms from Homematic IP right now.",
    save: "Save",
    saving: "Saving…",
    saved: "Saved",
    saveFailed: "Couldn't save the settings.",
    startsTomorrow: "Today's time has passed — it runs from tomorrow on. Use “Run now” to apply today's rules.",
    previewTitle: "Plan",
    today: "Today",
    tomorrow: "Tomorrow",
    stateAway: "lower to {t}",
    statePresent: "stays",
    stateUnset: "not entered",
    unsavedHint: "Save to update the plan.",
    runNow: "Run now",
    running: "Running…",
    lastRun: "Last run",
    never: "Hasn't run yet.",
    triggerSchedule: "scheduled",
    triggerManual: "manual",
    runFailed: "Didn't run: {error}",
    noRules: "No rooms set up.",
    outcomeLowered: "lowered from {from} to {t}",
    outcomeFailed: "failed: {error}",
    reasonUNSET: "not entered – left alone",
    reasonPRESENT: "someone's home – left alone",
    reasonROOM_MISSING: "room not found",
    reasonNO_THERMOSTAT: "no thermostat connected",
    reasonNOT_AUTO: "not in Auto mode – left alone",
    reasonBOOST: "boost running – left alone",
    reasonALREADY_LOW: "already at or below base temperature",
  },
  assistant: {
    title: "Assistant",
    open: "Open assistant",
    close: "Close",
    newChat: "New chat",
    history: "Earlier chats",
    back: "Back",
    noHistory: "No earlier chats on this device.",
    historyHint: "Chats are kept on this device for 14 days.",
    placeholder: "Ask me anything…",
    send: "Send",
    stop: "Stop",
    greeting: "Hi {name}! I know your week plan, calendar, tasks, recipes and shopping list. How can I help?",
    suggestion1: "What's on this week?",
    suggestion2: "Suggest dinners for next week from our recipes",
    suggestion3: "Which tasks are due soon?",
    suggestion4: "Add milk and eggs to the shopping list",
    thinking: "Thinking…",
    confirmTitle: "Do you want me to do this?",
    confirm: "Yes, do it",
    cancel: "Cancel",
    declined: "cancelled",
    errNotConfigured: "The assistant isn't set up yet: OPENROUTER_API_KEY is missing on the server.",
    errNoCredits: "OpenRouter says the credits are used up.",
    errRateLimited: "Too many requests right now. Try again in a moment.",
    errFailed: "Something went wrong. Please try again.",
    retry: "Try again",
    recordStart: "Record voice message",
    recordStop: "Stop and send",
    transcribing: "Listening to your message…",
    errVoice: "Couldn't understand the voice message.",
    errVoiceModel: "The voice model can't transcribe speech. Set OPENROUTER_AUDIO_MODEL to a speech-to-text model, e.g. openai/whisper-large-v3.",
    errMic: "No access to the microphone.",
    tools: {
      list_family_members: "Looked up the family",
      get_week_plan: "Checked the week plan",
      update_day_plan: "Updated the week plan",
      set_work_location: "Set work location",
      search_recipes: "Searched recipes",
      get_recipe: "Opened a recipe",
      create_recipe: "Saved a recipe",
      update_recipe: "Updated a recipe",
      get_calendar: "Checked the calendar",
      list_tasks: "Checked tasks",
      create_task: "Created a task",
      update_task: "Updated a task",
      delete_task: "Delete a task",
      add_shopping_items: "Added to the shopping list",
      list_shopping_items: "Checked the shopping list",
      remove_shopping_items: "Removed from the shopping list",
      get_personal_profile: "Read your profile",
      capture_thoughts: "Saved to your todos",
      list_personal_todos: "Checked your todos",
      complete_personal_todos: "Ticked off todos",
      list_heating_rooms: "Checked the heating",
      get_heating_schedule: "Checked the heating schedule",
      set_room_heating: "Change the heating",
    },
  },
}

const es: Translations = {
  nav: {
    calendar: "Calendario",
    weekPlanner: "Planificador semanal",
    recipes: "Recetas",
    shopping: "Compras",
    tasks: "Tareas",
    thoughts: "Ideas",
    heating: "Calefacción",
    settings: "Ajustes",
    signOut: "Cerrar sesión",
  },
  home: {
    welcomeTitle: "Bienvenido a YourKieke",
    welcomeSubtitle: "Tu centro familiar compartido.",
    signInWithGoogle: "Iniciar sesión con Google",
    or: "o",
    username: "Usuario",
    password: "Contraseña",
    signingIn: "Iniciando sesión…",
    signIn: "Iniciar sesión",
    invalidCredentials: "Usuario o contraseña incorrectos",
    goodMorning: "Buenos días",
    goodAfternoon: "Buenas tardes",
    goodEvening: "Buenas noches",
    tasksThisWeek: "Tareas esta semana",
    allTasks: "→ Todas las tareas",
    noWeekYet: "Sin plan para esta semana.",
    goToWeekPlanning: "Ir al planificador →",
    previous: "Anterior",
    next: "Siguiente",
  },
  week: {
    title: "Planificador semanal",
    planNextWeek: "próxima semana",
    calendarLink: "Calendario familiar",
    planning: "Planificando…",
    noWeeksYet: "Sin semanas planificadas. Haz clic en \"+ próxima semana\" para empezar.",
    generateShopping: "Generar lista de compras",
  },
  weekBlock: {
    weather: "Clima",
    events: "Eventos",
    location: "Ubicación",
    lunch: "Almuerzo",
    dinner: "Cena",
    allDay: "Todo el día",
    locationOffice: "Oficina",
    locationHome: "Casa",
    locationNotSet: "Sin definir",
    locationAway: "De viaje",
    lunchPlaceholder: "Almuerzo…",
    dinnerPlaceholder: "Cena…",
    notiz: "Nota",
    notizPlaceholder: "Nota…",
    dayView: "Día",
    threeDayView: "3 Días",
    weekView: "Semana",
    addToShoppingList: "Añadir a la lista de compras",
    adding: "Añadiendo…",
    close: "Cerrar",
    withUs: "Con nosotros",
    withMona: "Con Mona",
    searchMeals: "Buscar recetas…",
    viewRecipe: "Ver receta",
  },
  calendar: {
    title: "Calendario",
    signInRequired: "Inicia sesión para ver el calendario.",
    today: "Hoy",
    updating: "Actualizando…",
    showLabel: "Mostrar:",
    filterCustody: "Custodia",
    filterGoogle: "Google Calendarios",
    filterImported: "Importados",
    noCalendarsSelected: "Sin calendarios de Google seleccionados.",
    goToSettings: "Ir a Ajustes →",
    toChooseCalendars: "para elegir qué calendarios sincronizar.",
    couldNotLoad: "No se pudieron cargar los eventos de Google Calendar:",
    retry: "Reintentar",
    close: "Cerrar",
    allDay: "Todo el día",
    custodyModalTitle: "Añadir horario de custodia",
    firstNight: "Primera noche",
    sleepsAt: "Emilia duerme en",
    withUs: "Con nosotros",
    elsewhere: "En otro lugar",
    recurring: "Recurrente",
    pattern: "Patrón",
    patternAlternatingWeeks: "Semanas alternas",
    patternSplit43: "Reparto 4/3",
    alternatingWeeks: "Semanas alternas · cambia los domingos",
    split43Description: "Reparto 4/3 · con nosotros domingo–martes, con Mona miércoles–sábado, cada semana",
    until: "Hasta",
    weeksOfSchedulePrefix: "Crea ~",
    weeksOfScheduleSuffix: "semanas de entradas",
    conflictWarning: "Ya hay entradas para estas fechas. Envía de nuevo para sobreescribirlas.",
    cancel: "Cancelar",
    overwrite: "Sobreescribir",
    saveSchedule: "Guardar horario",
  },
  meals: {
    addToShopping: "Añadir a la lista de la compra",
    addingToShopping: "Añadiendo…",
    addedToShopping: "{n} ingredientes añadidos a la lista de la compra.",
    nothingToAdd: "Todo ya está en la lista de la compra.",
    openShoppingList: "Abrir lista de la compra",
    addToShoppingFailed: "No se pudo añadir a la lista de la compra",
    copyLink: "Copiar enlace a esta receta",
    linkCopied: "Enlace copiado",
    title: "Recetas",
    newRecipe: "Nueva receta",
    backLink: "Recetas",
    allTypes: "Todos los tipos",
    allDiets: "Todas las dietas",
    typeMeal: "Comida",
    typeSnack: "Snack",
    typeDrink: "Bebida",
    typeBaked: "Horneado",
    typeAufstrich: "Untable",
    dietMeat: "Carne",
    dietFish: "Pescado",
    dietVegetarian: "Vegetariano",
    officeFilter: "Oficina",
    quickFilter: "30min",
    favoritesFilter: "★ Favoritos",
    noRecipesMatch: "No hay recetas que coincidan.",
    noRecipesYet: "Sin recetas aún. Añade tu primera receta.",
    aiImport: "Importar con IA",
    photoImport: "Importar foto / PDF",
    nameLabel: "Nombre *",
    typeLabel: "Tipo",
    dietLabel: "Dieta",
    servingsLabel: "Porciones",
    officeLabel: "Oficina",
    quickLabel: "Rápida",
    notesLabel: "Notas",
    notesPlaceholder: "Cualquier nota…",
    sourceLabel: "Fuente",
    sourcePlaceholder: "URL o nombre del libro / persona",
    ingredientsLabel: "Ingredientes",
    stepsLabel: "Pasos",
    preparationSteps: "Pasos de preparación",
    ingredientsHint: "Un ingrediente por línea.",
    stepsHint: "Un paso por línea.",
    saveRecipe: "Guardar receta",
    savingRecipe: "Guardando…",
    addPhoto: "Añadir foto",
    uploading: "Subiendo…",
    change: "Cambiar",
    remove: "Eliminar",
    insertRecipeOrUrl: "Pega una receta o URL aquí",
    import: "Importar",
    importing: "Importando…",
    notFound: "Receta no encontrada.",
    deleting: "Eliminando…",
    deleteConfirm: "¿Seguro? Haz clic para confirmar",
    delete: "Eliminar",
    notesEmptyPrompt: "Haz clic para añadir notas…",
    sourceEmptyPrompt: "Haz clic para añadir fuente…",
    ingredientsEmptyPrompt: "Haz clic para añadir ingredientes…",
    stepsEmptyPrompt: "Haz clic para añadir pasos…",
    batchHint: "¿Varias recetas? Un enlace por línea, o separa los textos con una línea ---",
    batchItemsDetected: "{n} recetas detectadas",
    importAll: "Importar todo",
    goToRecipes: "Ir a recetas",
    batchImporting: "Importando… {current} / {total}",
    batchDoneAll: "{total} importados",
    batchDoneMixed: "{imported} importados, {failed} fallidos",
    batchDropzoneHint: "Suelta imágenes o PDFs aquí o haz clic",
    select: "Seleccionar",
    cancel: "Cancelar",
    clearFilters: "Limpiar",
    searchPlaceholder: "Buscar recetas…",
    apply: "Aplicar",
    saving: "Guardando…",
  },
  taskModal: {
    editTitle: "Editar tarea",
    newTitle: "Nueva tarea",
    nameLabel: "Nombre *",
    namePlaceholder: "Nombre de la tarea",
    descriptionLabel: "Descripción",
    descriptionPlaceholder: "Detalles opcionales…",
    dueDateLabel: "Fecha límite *",
    assigneesLabel: "Asignados",
    nameRequired: "El nombre es obligatorio",
    dueDateRequired: "La fecha límite es obligatoria",
    failedDelete: "Error al eliminar",
    failedSave: "Error al guardar",
    deleting: "Eliminando…",
    delete: "Eliminar",
    cancel: "Cancelar",
    saving: "Guardando…",
    save: "Guardar",
    deleteConfirm: "¿Eliminar esta tarea?",
  },
  tasks: {
    title: "Tareas",
    newTask: "Nueva tarea",
    overdue: "Atrasadas",
    thisWeek: "Esta semana",
    later: "Más adelante",
    done: "Hechas",
    allMembers: "Todos los miembros",
    showCompleted: "Mostrar completadas",
    noOpenTasks: "Sin tareas abiertas.",
    noTasksYet: "Sin tareas aún. Crea una para empezar.",
    noTasksDue: "Sin tareas pendientes esta semana.",
    noTasksMatch: "Sin tareas que coincidan.",
    taskNamePlaceholder: "Nombre de la tarea…",
    descriptionPlaceholder: "Detalles opcionales…",
    dueDateLabel: "Fecha límite",
    assigneesLabel: "Asignados",
    nameRequired: "El nombre es obligatorio.",
    dueDateRequired: "La fecha límite es obligatoria.",
    deleteTask: "Eliminar",
    deleting: "Eliminando…",
  },
  thoughts: {
    title: "Mis ideas",
    subtitle: "Escribe lo que tengas en mente.",
    privateHint: "Solo tú puedes ver esta lista.",
    placeholder: "p. ej. llamar al dentista mañana, idea para el cumpleaños de Mia: rocódromo, renovar pasaporte antes de fin de mes…",
    send: "Enviar",
    sending: "Ordenando…",
    sendHint: "Ctrl+Enter para enviar",
    voiceStart: "Iniciar entrada de voz",
    voiceStop: "Detener entrada de voz",
    voiceDenied: "El acceso al micrófono está bloqueado. Permítelo en los ajustes del navegador.",
    voiceFailed: "La entrada de voz falló. Inténtalo de nuevo.",
    added: "Añadido {n}:",
    failed: "No se pudo guardar. Inténtalo de nuevo.",
    all: "Todo",
    showCompleted: "Mostrar completadas",
    empty: "Nada por aquí: tienes la cabeza despejada.",
    emptyDone: "Aún no hay nada completado.",
    done: "Hecho",
    overdue: "Atrasado",
    editTitle: "Editar entrada",
    titleLabel: "Título",
    noteLabel: "Nota",
    categoryLabel: "Categoría",
    dueDateLabel: "Fecha límite",
    save: "Guardar",
    cancel: "Cancelar",
    delete: "Eliminar",
    titleRequired: "El título es obligatorio",
    quickAdd: "Nuevo pensamiento",
    quickTitle: "Nuevo pensamiento",
    viewAll: "Ver mis pensamientos",
    aboutTitle: "Sobre mí",
    aboutEmpty: "Cuéntale al asistente quién eres: así ordenará mejor tus pensamientos.",
    aboutHint: "Privado, solo para ti y tu asistente. Escribe libremente: quién eres, trabajo, aficiones, rutinas, amigos y familia. Consejo: escribe años de nacimiento en lugar de edades (\"Mia (2016)\") para que sigan siendo correctas. Tus familiares, tu ciudad y los cumpleaños guardados en el calendario se incluyen automáticamente.",
    aboutPlaceholder: "p. ej. Soy Alex, jefe de producto, teletrabajo lunes y viernes. Mi mujer Anna (1985), hijos Mia (2016) y Leo (2019): Mia tiene natación los martes. Mejores amigos: Jonas (Berlín), Sarah. Me gusta correr y cocinar, y estoy reformando el baño. Dentista: Dr. Weber.",
    aboutSaving: "Guardando…",
    aboutSaved: "Guardado",
    manageCategories: "Categorías",
    categoriesTitle: "Categorías y proyectos",
    categoriesHint: "Cada nuevo pensamiento se archiva en una de ellas. Una breve descripción de lo que pertenece a cada categoría ayuda al asistente a acertar.",
    categoryNamePlaceholder: "Nueva categoría o proyecto, p. ej. Ultramaratón",
    categoryDescriptionPlaceholder: "¿Qué va aquí? p. ej. carreras, entrenamiento, equipo, nutrición",
    addCategory: "Añadir",
    categoryExists: "Esta categoría ya existe",
    deleteCategoryConfirm: "¿Eliminar \"{name}\"? Sus {n} elemento(s) abiertos pasan a Inbox.",
    emptyCategory: "Aún no hay nada: arrastra elementos aquí.",
    close: "Cerrar",
  },
  shopping: {
    title: "Lista de compras",
    qty: "Cant.",
    addItemPlaceholder: "Añadir artículo…",
    add: "Añadir",
    noItems: "Sin artículos. Añade algo arriba.",
    other: "Otros",
    editItem: "Editar artículo",
    itemName: "Artículo",
    category: "Categoría",
    save: "Guardar",
    cancel: "Cancelar",
    failedToSave: "Error al guardar el artículo",
    tags: "Etiquetas",
    note: "Nota",
    notePlaceholder: "p. ej. para qué receta",
    allItems: "Todos",
    noItemsWithTag: "No hay artículos con esta etiqueta.",
    removeItem: "Eliminar artículo",
    clearList: "Limpiar lista",
    failedToAdd: "Error al añadir artículo",
    offlineNotice: "Sin conexión: se muestra la lista guardada. Los cambios se guardan en este dispositivo y se sincronizan solos.",
    pendingSync: "{n} cambio(s) pendientes de sincronizar",
    tagOnlyHint: "Solo artículos de {tag}: toca otra vez para ocultarlos",
    tagHiddenHint: "Artículos de {tag} ocultos: toca para mostrarlos",
    showRecipeNotes: "Mostrar para qué recetas son",
    hideRecipeNotes: "Ocultar para qué recetas son",
    defaultCategories: {
      "Fruit/Vegetables": "Frutas y verduras",
      "Meat": "Carne",
      "Fish": "Pescado",
      "Milk Products": "Lácteos",
      "Bread": "Pan",
      "Canned, Glass": "Conservas",
      "Condiments": "Condimentos",
      "Sauces": "Salsas",
      "Frozen": "Congelados",
      "Nuts/Snacks": "Frutos secos y snacks",
      "Drinks": "Bebidas",
    },
  },
  onboarding: {
    welcomeTitle: "Bienvenido a YourKieke",
    welcomeSubtitle: "¿Quieres crear una nueva familia o unirte a una existente?",
    createFamilyLabel: "Crear una familia",
    createFamilyDesc: "Crea un nuevo espacio familiar e invita miembros",
    joinFamilyLabel: "Unirse a una familia",
    joinFamilyDesc: "Introduce el código compartido por un familiar",
    back: "← Atrás",
    createTitle: "Crea tu familia",
    createSubtitle: "Dale un nombre a tu familia y establece tu ubicación.",
    familyNameLabel: "Nombre de la familia",
    optional: "(opcional)",
    familyNamePlaceholder: "p.ej. Los García",
    homeCityLabel: "Ciudad de origen",
    cityPlaceholder: "p.ej. Madrid",
    cityHint: "Se usa para mostrar el tiempo en la pantalla de inicio.",
    creating: "Creando…",
    createButton: "Crear familia",
    joinTitle: "Unirse a una familia",
    joinSubtitle: "Introduce el código de 10 dígitos compartido por tu familia.",
    joinCodeLabel: "Código de invitación",
    joining: "Uniéndose…",
    joinButton: "Unirse a la familia",
    isReady: "está lista",
    shareCodeSubtitle: "Comparte este código con tus familiares para que puedan unirse.",
    codeHint: "Cualquiera con este código puede unirse a tu familia. También puedes encontrarlo en Ajustes.",
    goHome: "Ir al inicio →",
    errorInvalidCode: "Ese código no coincide con ninguna familia. Revisa si hay errores.",
    errorGeneric: "Algo salió mal. Por favor, inténtalo de nuevo.",
  },
  settings: {
    featuresTitle: "Funciones",
    featuresDesc: "Activa o desactiva módulos opcionales para toda la familia.",
    featuresOnlyAdmins: "Solo los administradores y los padres pueden cambiarlas.",
    featureHeating: "Calefacción (Homematic IP)",
    featureHeatingHint: "Página de calefacción, icono de estado, programación inteligente y control desde el asistente.",
    featureCustody: "Custodia compartida",
    featureCustodyHint: "Planifica qué días un niño está contigo o con el otro progenitor: fila en el planificador, entradas en el calendario, regla de calefacción.",
    calendarTitleLabel: "Nombre del calendario",
    calendarTitleHint: "Se muestra como enlace al calendario en el planificador semanal.",
    featuresSave: "Guardar",
    featuresSaving: "Guardando…",
    featuresSaved: "Guardado",
    featuresSaveFailed: "No se pudo guardar.",
    title: "Ajustes",
    lastRelease: "Última versión",
    profile: "Perfil",
    googleCalendar: "Google Calendar",
    location: "Ubicación",
    family: "Familia",
    shopping: "Compras",
    integrations: "Integraciones",
    language: "Idioma",
    appearance: "Apariencia",
    appearanceDesc: "Elige cómo se ve la app.",
    themeLight: "Claro",
    themeDark: "Oscuro",
    themeSystem: "Sistema",
    profileDesc: "Tu nombre visible en la app.",
    profileNameLabel: "Nombre",
    profileNamePlaceholder: "Tu nombre",
    locationDesc: "Tu ciudad se usa para mostrar el tiempo en la pantalla de inicio.",
    homeCityLabel: "Ciudad de origen",
    homeCityPlaceholder: "p.ej. Madrid",
    save: "Guardar",
    saving: "Guardando…",
    saved: "¡Guardado!",
    cancel: "Cancelar",
    loading: "Cargando…",
    loadingCalendars: "Cargando calendarios…",
    retry: "Reintentar",
    remove: "Eliminar",
    confirmQuestion: "¿Confirmar?",
    generate: "Generar",
    generating: "Generando…",
    addCalendar: "Añadir calendario",
    adding: "Añadiendo…",
    calendarImport: "Importar",
    importedCalendarsTitle: "Calendarios importados (iCal)",
    importedCalendarsDesc: "Añade cualquier calendario por su URL .ics.",
    noImportedCalendars: "Sin calendarios importados.",
    noGoogleCalendars: "No se encontraron calendarios de Google.",
    googleCalendarDesc: "Elige qué calendarios de Google sincronizar.",
    colorLabel: "Color",
    calendarNamePlaceholder: "Nombre del calendario",
    familyNameLabel: "Nombre de la familia",
    familyNamePlaceholder: "Mi Familia",
    joinCodeLabel: "Código de invitación",
    joinCodeDesc: "Comparte con miembros de la familia para invitarlos.",
    membersTitle: "Miembros",
    membersDesc: "Los administradores pueden cambiar roles y activar o desactivar cuentas.",
    addMember: "+ Añadir miembro",
    addMemberTitle: "Añadir miembro",
    resetPassword: "Restablecer contraseña",
    deactivate: "Desactivar",
    activate: "Activar",
    you: "tú",
    categoriesTitle: "Categorías",
    blacklistTitle: "Lista negra",
    blacklistDesc: "Términos excluidos de las sugerencias automáticas.",
    rename: "Renombrar",
    add: "Añadir",
    newCategoryPlaceholder: "Nueva categoría…",
    newTermPlaceholder: "Nuevo término…",
    languageTitle: "Idioma",
    languageDesc: "Elige el idioma de visualización.",
    chooseLanguage: "Idioma",
    roleMember: "Miembro",
    roleParent: "Padre/Madre",
    roleAdmin: "Admin",
    newPasswordPlaceholder: "Nueva contraseña (mín. 8)",
    creating: "Creando…",
    nameLabel: "Nombre",
    usernameLabel: "Usuario",
    passwordLabel: "Contraseña",
    failedSave: "Error al guardar.",
    failedSaveRetry: "Error al guardar. Inténtalo de nuevo.",
    minChars: "Mín. 8 caracteres",
    copyCode: "Copiar código",
    apiTokensTitle: "Conectar Claude (MCP)",
    apiTokensDesc: "Crea un token personal para que Claude pueda usar Kieke a través del endpoint MCP: consultar y planificar la semana (comidas, notas, lugar de trabajo), buscar, subir y editar recetas, ver el calendario, gestionar las tareas familiares y la lista de la compra, controlar la calefacción y llevar tus pendientes privados. Cada token actúa en tu nombre: tus pendientes privados siguen siendo solo tuyos.",
    mcpEndpointLabel: "Endpoint MCP",
    apiTokenCreated: "Nuevo token: cópialo ahora, no se volverá a mostrar",
    mcpSetupLabel: "Añádelo a Claude Code con:",
    connectorSetupLabel: "Para claude.ai y las apps de Claude, añade un conector personalizado (Ajustes → Conectores) con esta URL:",
    apiTokenNamePlaceholder: "Nombre del token, p. ej. Claude Code",
    createToken: "Crear token",
    revoke: "Revocar",
    lastUsed: "último uso",
    neverUsed: "nunca usado",
    noApiTokens: "Aún no hay tokens.",
    copy: "Copiar",
  },
  heating: {
    disabled: "La calefacción está desactivada para tu familia.",
    enableInSettings: "Activar en ajustes",
    section: "Calefacción",
    title: "Calefacción Homematic IP",
    desc: "Conecta tu Access Point de Homematic IP para ver y cambiar la temperatura de las habitaciones en Kieke.",
    sgtinLabel: "ID del Access Point (SGTIN)",
    sgtinHint: "Está en la etiqueta de la parte trasera del Access Point, p. ej. 3014-F711-A000-…",
    pinLabel: "PIN del sistema",
    pinHint: "Solo si configuraste uno en la app de Homematic IP.",
    connect: "Conectar",
    connecting: "Conectando…",
    pressButtonTitle: "Ahora pulsa el botón azul de tu Access Point",
    pressButtonHint: "Kieke espera a que pulses el botón y continúa automáticamente.",
    timeLeft: "Tiempo restante",
    cancel: "Cancelar",
    connectedTo: "Conectado al Access Point",
    disconnect: "Desconectar",
    confirmDisconnect: "¿Desconectar?",
    disconnectHint: "Kieke olvida la clave de acceso. Tus termostatos y horarios no cambian.",
    errInvalidSgtin: "Eso no parece un SGTIN. Tiene 24 caracteres (letras A–F y números).",
    errInvalidPin: "El PIN es incorrecto.",
    errLocked: "El Access Point está bloqueado. Espera un momento y vuelve a intentarlo.",
    errUnreachable: "La nube de Homematic IP no está disponible ahora mismo.",
    errThrottled: "Demasiadas solicitudes a la nube de Homematic IP. Inténtalo de nuevo en un minuto.",
    errNotAuthorized: "Homematic IP rechazó la clave de acceso. Desconecta y vuelve a conectar.",
    errExpired: "Se acabó el tiempo para pulsar el botón. Revisa el ID del Access Point y empieza de nuevo.",
    errUnknown: "Algo salió mal. Inténtalo de nuevo.",
    target: "Objetivo",
    humidity: "Humedad",
    windowOpen: "Ventana abierta",
    lowBattery: "Batería baja",
    modeAuto: "Auto",
    modeManual: "Manual",
    modeEco: "Eco",
    boost: "Boost",
    noRooms: "No se encontraron habitaciones con calefacción en Homematic IP.",
    loadFailed: "No se pudo cargar la calefacción ahora mismo.",
    thermostats: "termostatos",
    pageTitle: "Calefacción",
    connection: "Conexión",
    goToSettings: "Conectar en ajustes",
    notConnected: "Conecta tu Access Point de Homematic IP para ver y controlar la calefacción aquí.",
    statusOnline: "Access Point conectado",
    statusOffline: "Access Point sin conexión",
    statusError: "Calefacción no disponible",
    statusPairing: "Emparejando – pulsa el botón azul del Access Point.",
    statusDisconnected: "Calefacción no conectada",
    offlineHint: "El Access Point no está conectado a la nube de Homematic IP. Los valores pueden estar desactualizados y los cambios no llegarán a los termostatos.",
    current: "Actual",
    mode: "Modo",
    valve: "Válvula",
    autoHint: "En modo Auto, una nueva temperatura objetivo dura hasta el siguiente punto de cambio del horario.",
    schedule: "Horario",
    weekPlan: "Plan semanal",
    profileFallback: "Perfil {n}",
    scheduleReadOnly: "Se edita en la app Homematic IP",
    scheduleHint: "Los horarios se leen de Homematic IP y solo se pueden cambiar en la app Homematic IP.",
    scheduleInactive: "Horario en pausa – no está en modo Auto",
    nextSwitch: "{when} a las {time} → {temp}",
    noSwitch: "Misma temperatura toda la semana",
    scheduleFailed: "No se pudo leer el horario de Homematic IP.",
    today: "Hoy",
    tomorrow: "Mañana",
    allDay: "Todo el día",
    otherwise: "resto",
  },
  heatingAuto: {
    title: "Programación inteligente",
    desc: "Cada mañana Kieke baja la temperatura de las habitaciones cuyas personas no están en casa ese día, según el planificador semanal. La habitación sigue en modo automático: la temperatura más baja dura hasta el siguiente punto de cambio y luego vuelve a mandar el plan semanal de Homematic. Los cambios en el dispositivo o en la app siempre tienen prioridad.",
    enabled: "Activa",
    baseTemperature: "Temperatura base",
    time: "Hora",
    rulesTitle: "Habitaciones",
    rulesHint: "Si no hay nada anotado en el planificador para ese día, la habitación no se toca. Tampoco las habitaciones en modo manual o eco, con boost o que ya están a la temperatura base o por debajo.",
    ruleNone: "No bajar",
    ruleWorkAway: "{name} no trabaja desde casa",
    ruleChildAway: "{name} no está con nosotros",
    noThermostat: "sin termostato conectado",
    roomsUnavailable: "No se pudieron cargar las habitaciones de Homematic IP.",
    save: "Guardar",
    saving: "Guardando…",
    saved: "Guardado",
    saveFailed: "No se pudo guardar la configuración.",
    startsTomorrow: "La hora de hoy ya pasó: se ejecuta a partir de mañana. Usa “Ejecutar ahora” para aplicar las reglas hoy.",
    previewTitle: "Previsión",
    today: "Hoy",
    tomorrow: "Mañana",
    stateAway: "bajar a {t}",
    statePresent: "se mantiene",
    stateUnset: "sin datos",
    unsavedHint: "Guarda para actualizar la previsión.",
    runNow: "Ejecutar ahora",
    running: "Ejecutando…",
    lastRun: "Última ejecución",
    never: "Aún no se ha ejecutado.",
    triggerSchedule: "programada",
    triggerManual: "manual",
    runFailed: "No se ejecutó: {error}",
    noRules: "No hay habitaciones configuradas.",
    outcomeLowered: "bajada de {from} a {t}",
    outcomeFailed: "falló: {error}",
    reasonUNSET: "sin datos – sin cambios",
    reasonPRESENT: "hay alguien en casa – sin cambios",
    reasonROOM_MISSING: "habitación no encontrada",
    reasonNO_THERMOSTAT: "sin termostato conectado",
    reasonNOT_AUTO: "no está en modo automático – sin cambios",
    reasonBOOST: "boost activo – sin cambios",
    reasonALREADY_LOW: "ya está a la temperatura base o por debajo",
  },
  assistant: {
    title: "Asistente",
    open: "Abrir asistente",
    close: "Cerrar",
    newChat: "Nuevo chat",
    history: "Chats anteriores",
    back: "Volver",
    noHistory: "No hay chats anteriores en este dispositivo.",
    historyHint: "Los chats se guardan 14 días en este dispositivo.",
    placeholder: "Pregúntame algo…",
    send: "Enviar",
    stop: "Detener",
    greeting: "¡Hola {name}! Conozco vuestro plan semanal, calendario, tareas, recetas y lista de la compra. ¿En qué te ayudo?",
    suggestion1: "¿Qué hay esta semana?",
    suggestion2: "Sugiere cenas para la próxima semana con nuestras recetas",
    suggestion3: "¿Qué tareas vencen pronto?",
    suggestion4: "Añade leche y huevos a la lista de la compra",
    thinking: "Pensando…",
    confirmTitle: "¿Quieres que lo haga?",
    confirm: "Sí, hazlo",
    cancel: "Cancelar",
    declined: "cancelado",
    errNotConfigured: "El asistente aún no está configurado: falta OPENROUTER_API_KEY en el servidor.",
    errNoCredits: "OpenRouter dice que se acabaron los créditos.",
    errRateLimited: "Demasiadas solicitudes. Inténtalo de nuevo en un momento.",
    errFailed: "Algo salió mal. Inténtalo de nuevo.",
    retry: "Reintentar",
    recordStart: "Grabar mensaje de voz",
    recordStop: "Detener y enviar",
    transcribing: "Escuchando tu mensaje…",
    errVoice: "No se pudo entender el mensaje de voz.",
    errVoiceModel: "El modelo de voz no puede transcribir. Pon en OPENROUTER_AUDIO_MODEL un modelo de voz a texto, p. ej. openai/whisper-large-v3.",
    errMic: "Sin acceso al micrófono.",
    tools: {
      list_family_members: "Consultó la familia",
      get_week_plan: "Revisó el plan semanal",
      update_day_plan: "Actualizó el plan semanal",
      set_work_location: "Fijó el lugar de trabajo",
      search_recipes: "Buscó recetas",
      get_recipe: "Abrió una receta",
      create_recipe: "Guardó una receta",
      update_recipe: "Actualizó una receta",
      get_calendar: "Revisó el calendario",
      list_tasks: "Revisó las tareas",
      create_task: "Creó una tarea",
      update_task: "Actualizó una tarea",
      delete_task: "Eliminar una tarea",
      add_shopping_items: "Añadió a la lista de la compra",
      list_shopping_items: "Revisó la lista de la compra",
      remove_shopping_items: "Quitó de la lista de la compra",
      get_personal_profile: "Leyó tu perfil",
      capture_thoughts: "Guardó en tus pendientes",
      list_personal_todos: "Revisó tus pendientes",
      complete_personal_todos: "Marcó pendientes",
      list_heating_rooms: "Revisó la calefacción",
      get_heating_schedule: "Revisó el horario de calefacción",
      set_room_heating: "Cambiar la calefacción",
    },
  },
}

const de: Translations = {
  nav: {
    calendar: "Kalender",
    weekPlanner: "Wochenplaner",
    recipes: "Rezepte",
    shopping: "Einkauf",
    tasks: "Aufgaben",
    thoughts: "Gedanken",
    heating: "Heizung",
    settings: "Einstellungen",
    signOut: "Abmelden",
  },
  home: {
    welcomeTitle: "Willkommen bei YourKieke",
    welcomeSubtitle: "Euer gemeinsames Familien-Hub.",
    signInWithGoogle: "Mit Google anmelden",
    or: "oder",
    username: "Benutzername",
    password: "Passwort",
    signingIn: "Anmelden…",
    signIn: "Anmelden",
    invalidCredentials: "Benutzername oder Passwort falsch",
    goodMorning: "Guten Morgen",
    goodAfternoon: "Guten Tag",
    goodEvening: "Guten Abend",
    tasksThisWeek: "Aufgaben diese Woche",
    allTasks: "→ Alle Aufgaben",
    noWeekYet: "Noch kein Plan für diese Woche.",
    goToWeekPlanning: "Zur Wochenplanung →",
    previous: "Zurück",
    next: "Weiter",
  },
  week: {
    title: "Wochenplaner",
    planNextWeek: "nächste Woche",
    calendarLink: "Familienkalender",
    planning: "Plane…",
    noWeeksYet: "Noch keine Wochen geplant. Klicke auf \"+ nächste Woche\", um zu beginnen.",
    generateShopping: "Einkaufsliste erstellen",
  },
  weekBlock: {
    weather: "Wetter",
    events: "Termine",
    location: "Ort",
    lunch: "Mittagessen",
    dinner: "Abendessen",
    allDay: "Ganztägig",
    locationOffice: "Büro",
    locationHome: "Zuhause",
    locationNotSet: "Nicht festgelegt",
    locationAway: "Unterwegs",
    lunchPlaceholder: "Mittagessen…",
    dinnerPlaceholder: "Abendessen…",
    notiz: "Notiz",
    notizPlaceholder: "Notiz…",
    dayView: "Tag",
    threeDayView: "3 Tage",
    weekView: "Woche",
    addToShoppingList: "Zur Einkaufsliste hinzufügen",
    adding: "Füge hinzu…",
    close: "Schließen",
    withUs: "Bei uns",
    withMona: "Bei Mona",
    searchMeals: "Rezepte suchen…",
    viewRecipe: "Rezept ansehen",
  },
  calendar: {
    title: "Kalender",
    signInRequired: "Bitte anmelden, um den Kalender zu sehen.",
    today: "Heute",
    updating: "Aktualisiere…",
    showLabel: "Anzeigen:",
    filterCustody: "Sorgerecht",
    filterGoogle: "Google Kalender",
    filterImported: "Importiert",
    noCalendarsSelected: "Keine Google-Kalender ausgewählt.",
    goToSettings: "Zu Einstellungen →",
    toChooseCalendars: "um zu wählen, welche Kalender synchronisiert werden sollen.",
    couldNotLoad: "Google-Kalender-Ereignisse konnten nicht geladen werden:",
    retry: "Erneut versuchen",
    close: "Schließen",
    allDay: "Ganztägig",
    custodyModalTitle: "Sorgerechtszeitplan hinzufügen",
    firstNight: "Erste Nacht",
    sleepsAt: "Emilia schläft bei",
    withUs: "Bei uns",
    elsewhere: "Woanders",
    recurring: "Wiederkehrend",
    pattern: "Muster",
    patternAlternatingWeeks: "Alternierende Wochen",
    patternSplit43: "4/3-Aufteilung",
    alternatingWeeks: "Alternierende Wochen · wechselt sonntags",
    split43Description: "4/3-Aufteilung · bei uns Sonntag–Dienstag, bei Mona Mittwoch–Samstag, jede Woche",
    until: "Bis",
    weeksOfSchedulePrefix: "Erstellt ~",
    weeksOfScheduleSuffix: "Wochen Einträge",
    conflictWarning: "Für diese Daten gibt es bereits Einträge. Erneut absenden zum Überschreiben.",
    cancel: "Abbrechen",
    overwrite: "Überschreiben",
    saveSchedule: "Zeitplan speichern",
  },
  meals: {
    addToShopping: "Auf die Einkaufsliste",
    addingToShopping: "Wird hinzugefügt…",
    addedToShopping: "{n} Zutaten auf die Einkaufsliste gesetzt.",
    nothingToAdd: "Steht schon alles auf der Einkaufsliste.",
    openShoppingList: "Zur Einkaufsliste",
    addToShoppingFailed: "Konnte nicht zur Einkaufsliste hinzugefügt werden",
    copyLink: "Link zu diesem Rezept kopieren",
    linkCopied: "Link kopiert",
    title: "Rezepte",
    newRecipe: "Neues Rezept",
    backLink: "Rezepte",
    allTypes: "Alle Typen",
    allDiets: "Alle Diäten",
    typeMeal: "Mahlzeit",
    typeSnack: "Snack",
    typeDrink: "Getränk",
    typeBaked: "Gebacken",
    typeAufstrich: "Aufstrich",
    dietMeat: "Fleisch",
    dietFish: "Fisch",
    dietVegetarian: "Vegetarisch",
    officeFilter: "Büro",
    quickFilter: "30min",
    favoritesFilter: "★ Favoriten",
    noRecipesMatch: "Keine Rezepte entsprechen den Filtern.",
    noRecipesYet: "Noch keine Rezepte. Füge dein erstes Rezept hinzu.",
    aiImport: "KI-Import",
    photoImport: "Foto- / PDF-Import",
    nameLabel: "Name *",
    typeLabel: "Typ",
    dietLabel: "Diät",
    servingsLabel: "Portionen",
    officeLabel: "Büro",
    quickLabel: "Schnell",
    notesLabel: "Notizen",
    notesPlaceholder: "Beliebige Notizen…",
    sourceLabel: "Quelle",
    sourcePlaceholder: "URL oder Buch- / Personenname",
    ingredientsLabel: "Zutaten",
    stepsLabel: "Schritte",
    preparationSteps: "Zubereitungsschritte",
    ingredientsHint: "Eine Zutat pro Zeile.",
    stepsHint: "Ein Schritt pro Zeile.",
    saveRecipe: "Rezept speichern",
    savingRecipe: "Speichere…",
    addPhoto: "Foto hinzufügen",
    uploading: "Lade hoch…",
    change: "Ändern",
    remove: "Entfernen",
    insertRecipeOrUrl: "Rezept oder URL einfügen",
    import: "Importieren",
    importing: "Importiere…",
    notFound: "Rezept nicht gefunden.",
    deleting: "Lösche…",
    deleteConfirm: "Sicher? Klicken zum Bestätigen",
    delete: "Löschen",
    notesEmptyPrompt: "Klicken um Notizen hinzuzufügen…",
    sourceEmptyPrompt: "Klicken um Quelle hinzuzufügen…",
    ingredientsEmptyPrompt: "Klicken um Zutaten hinzuzufügen…",
    stepsEmptyPrompt: "Klicken um Schritte hinzuzufügen…",
    batchHint: "Mehrere Rezepte? Ein Link pro Zeile oder Rezepttexte mit einer Zeile --- trennen",
    batchItemsDetected: "{n} Rezepte erkannt",
    importAll: "Alle importieren",
    goToRecipes: "Zu den Rezepten",
    batchImporting: "Importiere… {current} / {total}",
    batchDoneAll: "Alle {total} importiert",
    batchDoneMixed: "{imported} importiert, {failed} fehlgeschlagen",
    batchDropzoneHint: "Bilder oder PDFs hier ablegen oder klicken",
    select: "Auswählen",
    cancel: "Abbrechen",
    clearFilters: "Zurücksetzen",
    searchPlaceholder: "Rezepte suchen…",
    apply: "Übernehmen",
    saving: "Speichern…",
  },
  taskModal: {
    editTitle: "Aufgabe bearbeiten",
    newTitle: "Neue Aufgabe",
    nameLabel: "Name *",
    namePlaceholder: "Aufgabenname",
    descriptionLabel: "Beschreibung",
    descriptionPlaceholder: "Optionale Details…",
    dueDateLabel: "Fälligkeitsdatum *",
    assigneesLabel: "Zugewiesen an",
    nameRequired: "Name ist erforderlich",
    dueDateRequired: "Fälligkeitsdatum ist erforderlich",
    failedDelete: "Löschen fehlgeschlagen",
    failedSave: "Speichern fehlgeschlagen",
    deleting: "Lösche…",
    delete: "Löschen",
    cancel: "Abbrechen",
    saving: "Speichere…",
    save: "Speichern",
    deleteConfirm: "Diese Aufgabe löschen?",
  },
  tasks: {
    title: "Aufgaben",
    newTask: "Neue Aufgabe",
    overdue: "Überfällig",
    thisWeek: "Diese Woche",
    later: "Später",
    done: "Erledigt",
    allMembers: "Alle Mitglieder",
    showCompleted: "Erledigte anzeigen",
    noOpenTasks: "Keine offenen Aufgaben.",
    noTasksYet: "Noch keine Aufgaben. Erstelle eine zum Starten.",
    noTasksDue: "Keine Aufgaben diese Woche oder überfällig.",
    noTasksMatch: "Keine passenden Aufgaben.",
    taskNamePlaceholder: "Aufgabenname…",
    descriptionPlaceholder: "Optionale Details…",
    dueDateLabel: "Fälligkeitsdatum",
    assigneesLabel: "Zugewiesen an",
    nameRequired: "Name ist erforderlich.",
    dueDateRequired: "Fälligkeitsdatum ist erforderlich.",
    deleteTask: "Löschen",
    deleting: "Lösche…",
  },
  thoughts: {
    title: "Meine Gedanken",
    subtitle: "Schreib einfach auf, was dir durch den Kopf geht.",
    privateHint: "Nur du kannst diese Liste sehen.",
    placeholder: "z. B. morgen Zahnarzt anrufen, Idee für Mias Geburtstag: Kletterhalle, Reisepass bis Monatsende verlängern…",
    send: "Senden",
    sending: "Sortiere…",
    sendHint: "Strg+Enter zum Senden",
    voiceStart: "Spracheingabe starten",
    voiceStop: "Spracheingabe beenden",
    voiceDenied: "Mikrofonzugriff blockiert. Erlaube ihn in den Browser-Einstellungen.",
    voiceFailed: "Spracheingabe fehlgeschlagen. Bitte versuch es noch einmal.",
    added: "{n} hinzugefügt:",
    failed: "Konnte nicht gespeichert werden. Bitte nochmal versuchen.",
    all: "Alle",
    showCompleted: "Erledigte anzeigen",
    empty: "Nichts offen – dein Kopf ist frei.",
    emptyDone: "Noch nichts erledigt.",
    done: "Erledigt",
    overdue: "Überfällig",
    editTitle: "Eintrag bearbeiten",
    titleLabel: "Titel",
    noteLabel: "Notiz",
    categoryLabel: "Kategorie",
    dueDateLabel: "Fällig am",
    save: "Speichern",
    cancel: "Abbrechen",
    delete: "Löschen",
    titleRequired: "Titel ist erforderlich",
    quickAdd: "Neuer Gedanke",
    quickTitle: "Neuer Gedanke",
    viewAll: "Zu meinen Gedanken",
    aboutTitle: "Über mich",
    aboutEmpty: "Erzähl dem Assistenten, wer du bist – dann sortiert er deine Gedanken besser.",
    aboutHint: "Privat, nur für dich und deinen Assistenten. Schreib frei: wer du bist, Arbeit, Hobbys, Routinen, Freunde und Familie. Tipp: Geburtsjahre statt Alter angeben („Mia (2016)“), dann stimmt es auch nächstes Jahr noch. Deine Familienmitglieder, euer Wohnort und die im Kalender gespeicherten Geburtstage werden automatisch berücksichtigt.",
    aboutPlaceholder: "z. B. Ich bin Alex, Produktmanager, Homeoffice Mo/Fr. Frau Anna (1985), Kinder Mia (2016) und Leo (2019) – Mia hat dienstags Schwimmen. Beste Freunde: Jonas (Berlin), Sarah. Ich laufe und koche gern und renoviere gerade das Bad. Zahnarzt: Dr. Weber.",
    aboutSaving: "Speichern…",
    aboutSaved: "Gespeichert",
    manageCategories: "Kategorien",
    categoriesTitle: "Kategorien & Projekte",
    categoriesHint: "Jeder neue Gedanke landet in einer davon. Eine kurze Beschreibung, was in eine Kategorie gehört, hilft dem Assistenten, richtig zu sortieren.",
    categoryNamePlaceholder: "Neue Kategorie oder Projekt, z. B. Ultralauf",
    categoryDescriptionPlaceholder: "Was gehört hierher? z. B. Wettkämpfe, Training, Ausrüstung, Ernährung",
    addCategory: "Hinzufügen",
    categoryExists: "Diese Kategorie gibt es schon",
    deleteCategoryConfirm: "„{name}“ löschen? Die {n} offenen Einträge wandern in die Inbox.",
    emptyCategory: "Noch nichts hier – zieh Einträge hierher.",
    close: "Schließen",
  },
  shopping: {
    title: "Einkaufsliste",
    qty: "Menge",
    addItemPlaceholder: "Artikel hinzufügen…",
    add: "Hinzufügen",
    noItems: "Noch keine Artikel. Füge oben etwas hinzu.",
    other: "Sonstiges",
    editItem: "Artikel bearbeiten",
    itemName: "Artikel",
    category: "Kategorie",
    save: "Speichern",
    cancel: "Abbrechen",
    failedToSave: "Artikel konnte nicht gespeichert werden",
    tags: "Tags",
    note: "Notiz",
    notePlaceholder: "z. B. für welches Rezept",
    allItems: "Alle",
    noItemsWithTag: "Keine Artikel mit diesem Tag.",
    removeItem: "Artikel entfernen",
    clearList: "Liste leeren",
    failedToAdd: "Artikel konnte nicht hinzugefügt werden",
    offlineNotice: "Du bist offline – die gespeicherte Liste wird angezeigt. Änderungen bleiben auf diesem Gerät und werden automatisch synchronisiert.",
    pendingSync: "{n} Änderung(en) warten auf Synchronisierung",
    tagOnlyHint: "Nur {tag}-Artikel – nochmal tippen zum Ausblenden",
    tagHiddenHint: "{tag}-Artikel ausgeblendet – tippen zum Einblenden",
    showRecipeNotes: "Rezepte zu den Einträgen anzeigen",
    hideRecipeNotes: "Rezepte zu den Einträgen ausblenden",
    defaultCategories: {
      "Fruit/Vegetables": "Obst & Gemüse",
      "Meat": "Fleisch",
      "Fish": "Fisch",
      "Milk Products": "Milchprodukte",
      "Bread": "Brot",
      "Canned, Glass": "Konserven & Gläser",
      "Condiments": "Gewürze",
      "Sauces": "Soßen",
      "Frozen": "Tiefkühl",
      "Nuts/Snacks": "Nüsse & Snacks",
      "Drinks": "Getränke",
    },
  },
  onboarding: {
    welcomeTitle: "Willkommen bei YourKieke",
    welcomeSubtitle: "Möchtest du eine neue Familie erstellen oder einer bestehenden beitreten?",
    createFamilyLabel: "Familie erstellen",
    createFamilyDesc: "Richte einen neuen Familienbereich ein und lade Mitglieder ein",
    joinFamilyLabel: "Familie beitreten",
    joinFamilyDesc: "Gib einen Einladungscode eines Familienmitglieds ein",
    back: "← Zurück",
    createTitle: "Deine Familie erstellen",
    createSubtitle: "Gib deiner Familie einen Namen und lege deinen Heimatort fest.",
    familyNameLabel: "Familienname",
    optional: "(optional)",
    familyNamePlaceholder: "z.B. Die Müllers",
    homeCityLabel: "Heimatstadt",
    cityPlaceholder: "z.B. Berlin",
    cityHint: "Wird für das Wetter auf dem Startbildschirm verwendet.",
    creating: "Erstelle…",
    createButton: "Familie erstellen",
    joinTitle: "Familie beitreten",
    joinSubtitle: "Gib den 10-stelligen Code ein, den deine Familie mit dir geteilt hat.",
    joinCodeLabel: "Einladungscode",
    joining: "Trete bei…",
    joinButton: "Familie beitreten",
    isReady: "ist bereit",
    shareCodeSubtitle: "Teile diesen Code mit deinen Familienmitgliedern, damit sie beitreten können.",
    codeHint: "Jeder mit diesem Code kann deiner Familie beitreten. Du findest ihn auch später in den Einstellungen.",
    goHome: "Zur Startseite →",
    errorInvalidCode: "Dieser Code passt zu keiner Familie. Überprüfe auf Tippfehler.",
    errorGeneric: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
  },
  settings: {
    featuresTitle: "Funktionen",
    featuresDesc: "Schalte optionale Module für die ganze Familie ein oder aus.",
    featuresOnlyAdmins: "Nur Admins und Eltern können das ändern.",
    featureHeating: "Heizung (Homematic IP)",
    featureHeatingHint: "Heizungsseite, Status-Icon, intelligenter Zeitplan und Heizungssteuerung im Assistenten.",
    featureCustody: "Wechselmodell",
    featureCustodyHint: "Plane, an welchen Tagen ein Kind bei euch oder beim anderen Elternteil ist: Zeile im Wochenplaner, Einträge im Kalender, Heizungsregel.",
    calendarTitleLabel: "Name des Kalenders",
    calendarTitleHint: "Erscheint als Kalender-Link im Wochenplaner.",
    featuresSave: "Speichern",
    featuresSaving: "Speichern…",
    featuresSaved: "Gespeichert",
    featuresSaveFailed: "Konnte nicht gespeichert werden.",
    title: "Einstellungen",
    lastRelease: "Letztes Release",
    profile: "Profil",
    googleCalendar: "Google Kalender",
    location: "Standort",
    family: "Familie",
    shopping: "Einkauf",
    integrations: "Integrationen",
    language: "Sprache",
    appearance: "Erscheinungsbild",
    appearanceDesc: "Wähle aus, wie die App aussieht.",
    themeLight: "Hell",
    themeDark: "Dunkel",
    themeSystem: "System",
    profileDesc: "Dein Anzeigename in der App.",
    profileNameLabel: "Name",
    profileNamePlaceholder: "Dein Name",
    locationDesc: "Deine Heimatstadt wird für das Wetter auf dem Startbildschirm verwendet.",
    homeCityLabel: "Heimatstadt",
    homeCityPlaceholder: "z.B. Berlin",
    save: "Speichern",
    saving: "Speichere…",
    saved: "Gespeichert!",
    cancel: "Abbrechen",
    loading: "Lade…",
    loadingCalendars: "Lade Kalender…",
    retry: "Erneut versuchen",
    remove: "Entfernen",
    confirmQuestion: "Bestätigen?",
    generate: "Generieren",
    generating: "Generiere…",
    addCalendar: "Kalender hinzufügen",
    adding: "Füge hinzu…",
    calendarImport: "Import",
    importedCalendarsTitle: "Importierte Kalender (iCal)",
    importedCalendarsDesc: "Füge beliebige Kalender per .ics-URL hinzu.",
    noImportedCalendars: "Noch keine importierten Kalender.",
    noGoogleCalendars: "Keine Google-Kalender in deinem Konto gefunden.",
    googleCalendarDesc: "Wähle aus, welche Google-Kalender synchronisiert werden sollen.",
    colorLabel: "Farbe",
    calendarNamePlaceholder: "Kalendername",
    familyNameLabel: "Familienname",
    familyNamePlaceholder: "Meine Familie",
    joinCodeLabel: "Einladungscode",
    joinCodeDesc: "Teile den Code mit Familienmitgliedern.",
    membersTitle: "Mitglieder",
    membersDesc: "Admins können Rollen ändern und Konten aktivieren oder deaktivieren.",
    addMember: "+ Mitglied hinzufügen",
    addMemberTitle: "Mitglied hinzufügen",
    resetPassword: "Passwort zurücksetzen",
    deactivate: "Deaktivieren",
    activate: "Aktivieren",
    you: "du",
    categoriesTitle: "Kategorien",
    blacklistTitle: "Schwarze Liste",
    blacklistDesc: "Begriffe, die von automatischen Vorschlägen ausgeschlossen sind.",
    rename: "Umbenennen",
    add: "Hinzufügen",
    newCategoryPlaceholder: "Neue Kategorie…",
    newTermPlaceholder: "Neuer Begriff…",
    languageTitle: "Sprache",
    languageDesc: "Anzeigesprache der App wählen.",
    chooseLanguage: "Sprache",
    roleMember: "Mitglied",
    roleParent: "Elternteil",
    roleAdmin: "Admin",
    newPasswordPlaceholder: "Neues Passwort (min. 8)",
    creating: "Erstelle…",
    nameLabel: "Name",
    usernameLabel: "Benutzername",
    passwordLabel: "Passwort",
    failedSave: "Speichern fehlgeschlagen.",
    failedSaveRetry: "Speichern fehlgeschlagen. Bitte erneut versuchen.",
    minChars: "Mind. 8 Zeichen",
    copyCode: "Code kopieren",
    apiTokensTitle: "Claude verbinden (MCP)",
    apiTokensDesc: "Erstelle ein persönliches Token, damit Claude Kieke über den MCP-Endpunkt unten nutzen kann: Woche ansehen und planen (Essen, Notizen, Arbeitsort), Rezepte suchen, hochladen und bearbeiten, Kalender ansehen, Familienaufgaben und Einkaufsliste verwalten, Heizung steuern und deine privaten Todos pflegen. Jedes Token handelt als du – deine privaten Todos bleiben deine.",
    mcpEndpointLabel: "MCP-Endpunkt",
    apiTokenCreated: "Neues Token – jetzt kopieren, es wird nicht noch einmal angezeigt",
    mcpSetupLabel: "In Claude Code hinzufügen mit:",
    connectorSetupLabel: "Für claude.ai und die Claude-Apps einen eigenen Connector (Einstellungen → Connectors) mit dieser URL hinzufügen:",
    apiTokenNamePlaceholder: "Token-Name, z. B. Claude Code",
    createToken: "Token erstellen",
    revoke: "Widerrufen",
    lastUsed: "zuletzt benutzt",
    neverUsed: "nie benutzt",
    noApiTokens: "Noch keine Tokens.",
    copy: "Kopieren",
  },
  heating: {
    disabled: "Die Heizung ist für eure Familie ausgeschaltet.",
    enableInSettings: "In den Einstellungen einschalten",
    section: "Heizung",
    title: "Homematic IP Heizung",
    desc: "Verbinde deinen Homematic IP Access Point, um Raumtemperaturen in Kieke zu sehen und zu ändern.",
    sgtinLabel: "Access Point ID (SGTIN)",
    sgtinHint: "Steht auf dem Aufkleber auf der Rückseite des Access Points, z. B. 3014-F711-A000-…",
    pinLabel: "System-PIN",
    pinHint: "Nur falls du in der Homematic IP App eine gesetzt hast.",
    connect: "Verbinden",
    connecting: "Verbinde…",
    pressButtonTitle: "Drück jetzt die blaue Taste am Access Point",
    pressButtonHint: "Kieke wartet auf den Tastendruck und macht dann automatisch weiter.",
    timeLeft: "Verbleibende Zeit",
    cancel: "Abbrechen",
    connectedTo: "Verbunden mit Access Point",
    disconnect: "Trennen",
    confirmDisconnect: "Trennen?",
    disconnectHint: "Kieke vergisst den Zugangsschlüssel. Thermostate und Heizpläne bleiben unverändert.",
    errInvalidSgtin: "Das sieht nicht nach einer SGTIN aus. Sie hat 24 Zeichen (Buchstaben A–F und Ziffern).",
    errInvalidPin: "Die PIN ist falsch.",
    errLocked: "Der Access Point ist gesperrt. Warte kurz und versuch es noch einmal.",
    errUnreachable: "Die Homematic IP Cloud ist gerade nicht erreichbar.",
    errThrottled: "Zu viele Anfragen an die Homematic IP Cloud. Versuch es in einer Minute noch einmal.",
    errNotAuthorized: "Homematic IP hat den Zugangsschlüssel abgelehnt. Bitte trennen und neu verbinden.",
    errExpired: "Die Zeit für den Tastendruck ist abgelaufen. Prüf die Access Point ID und starte neu.",
    errUnknown: "Etwas ist schiefgelaufen. Bitte versuch es noch einmal.",
    target: "Soll",
    humidity: "Luftfeuchte",
    windowOpen: "Fenster offen",
    lowBattery: "Batterie schwach",
    modeAuto: "Auto",
    modeManual: "Manuell",
    modeEco: "Eco",
    boost: "Boost",
    noRooms: "Keine Heizungsräume in Homematic IP gefunden.",
    loadFailed: "Die Heizung konnte gerade nicht geladen werden.",
    thermostats: "Thermostate",
    pageTitle: "Heizung",
    connection: "Verbindung",
    goToSettings: "In den Einstellungen verbinden",
    notConnected: "Verbinde deinen Homematic IP Access Point, um die Heizung hier zu sehen und zu steuern.",
    statusOnline: "Access Point verbunden",
    statusOffline: "Access Point offline",
    statusError: "Heizung nicht erreichbar",
    statusPairing: "Kopplung läuft – drück die blaue Taste am Access Point.",
    statusDisconnected: "Heizung nicht verbunden",
    offlineHint: "Der Access Point ist gerade nicht mit der Homematic IP Cloud verbunden. Werte können veraltet sein, Änderungen kommen nicht an den Thermostaten an.",
    current: "Ist",
    mode: "Modus",
    valve: "Ventil",
    autoHint: "Im Auto-Modus gilt eine neue Solltemperatur bis zum nächsten Schaltpunkt des Heizplans.",
    schedule: "Heizplan",
    weekPlan: "Wochenplan",
    profileFallback: "Profil {n}",
    scheduleReadOnly: "Bearbeiten in der Homematic IP App",
    scheduleHint: "Die Heizpläne werden aus Homematic IP gelesen und lassen sich nur in der Homematic IP App ändern.",
    scheduleInactive: "Heizplan pausiert – nicht im Auto-Modus",
    nextSwitch: "{when} um {time} → {temp}",
    noSwitch: "Die ganze Woche gleiche Temperatur",
    scheduleFailed: "Der Heizplan konnte nicht aus Homematic IP gelesen werden.",
    today: "Heute",
    tomorrow: "Morgen",
    allDay: "Ganztägig",
    otherwise: "sonst",
  },
  heatingAuto: {
    title: "Intelligenter Zeitplan",
    desc: "Jeden Morgen senkt Kieke die Räume ab, deren Personen an dem Tag nicht zu Hause sind – laut Wochenplaner. Der Raum bleibt im Automatik-Modus: Die niedrigere Temperatur gilt bis zum nächsten Schaltpunkt, danach übernimmt wieder der Homematic-Wochenplan. Änderungen am Gerät oder in der App haben immer Vorrang.",
    enabled: "Aktiv",
    baseTemperature: "Grundtemperatur",
    time: "Uhrzeit",
    rulesTitle: "Räume",
    rulesHint: "Ist im Wochenplaner für den Tag nichts eingetragen, bleibt der Raum unverändert. Ebenso Räume im manuellen oder Eco-Modus, mit Boost oder die schon auf oder unter der Grundtemperatur sind.",
    ruleNone: "Nicht absenken",
    ruleWorkAway: "{name} nicht im Homeoffice",
    ruleChildAway: "{name} nicht bei uns",
    noThermostat: "kein Thermostat verbunden",
    roomsUnavailable: "Die Räume konnten gerade nicht von Homematic IP geladen werden.",
    save: "Speichern",
    saving: "Speichern…",
    saved: "Gespeichert",
    saveFailed: "Die Einstellungen konnten nicht gespeichert werden.",
    startsTomorrow: "Die Uhrzeit ist heute schon vorbei – es läuft ab morgen. Mit „Jetzt ausführen“ gelten die Regeln sofort.",
    previewTitle: "Vorschau",
    today: "Heute",
    tomorrow: "Morgen",
    stateAway: "auf {t} absenken",
    statePresent: "bleibt",
    stateUnset: "nicht eingetragen",
    unsavedHint: "Speichern, um die Vorschau zu aktualisieren.",
    runNow: "Jetzt ausführen",
    running: "Läuft…",
    lastRun: "Letzte Ausführung",
    never: "Noch nicht ausgeführt.",
    triggerSchedule: "geplant",
    triggerManual: "manuell",
    runFailed: "Nicht ausgeführt: {error}",
    noRules: "Keine Räume eingerichtet.",
    outcomeLowered: "von {from} auf {t} abgesenkt",
    outcomeFailed: "fehlgeschlagen: {error}",
    reasonUNSET: "nicht eingetragen – unverändert",
    reasonPRESENT: "jemand zu Hause – unverändert",
    reasonROOM_MISSING: "Raum nicht gefunden",
    reasonNO_THERMOSTAT: "kein Thermostat verbunden",
    reasonNOT_AUTO: "nicht im Automatik-Modus – unverändert",
    reasonBOOST: "Boost läuft – unverändert",
    reasonALREADY_LOW: "schon auf oder unter Grundtemperatur",
  },
  assistant: {
    title: "Assistent",
    open: "Assistent öffnen",
    close: "Schließen",
    newChat: "Neuer Chat",
    history: "Frühere Chats",
    back: "Zurück",
    noHistory: "Keine früheren Chats auf diesem Gerät.",
    historyHint: "Chats bleiben 14 Tage auf diesem Gerät gespeichert.",
    placeholder: "Frag mich etwas…",
    send: "Senden",
    stop: "Stopp",
    greeting: "Hallo {name}! Ich kenne euren Wochenplan, Kalender, Aufgaben, Rezepte und die Einkaufsliste. Wobei kann ich helfen?",
    suggestion1: "Was steht diese Woche an?",
    suggestion2: "Schlag Abendessen für nächste Woche aus unseren Rezepten vor",
    suggestion3: "Welche Aufgaben sind bald fällig?",
    suggestion4: "Setz Milch und Eier auf die Einkaufsliste",
    thinking: "Denke nach…",
    confirmTitle: "Soll ich das machen?",
    confirm: "Ja, machen",
    cancel: "Abbrechen",
    declined: "abgebrochen",
    errNotConfigured: "Der Assistent ist noch nicht eingerichtet: OPENROUTER_API_KEY fehlt auf dem Server.",
    errNoCredits: "OpenRouter meldet: Das Guthaben ist aufgebraucht.",
    errRateLimited: "Gerade zu viele Anfragen. Versuch es gleich nochmal.",
    errFailed: "Da ist etwas schiefgelaufen. Bitte versuch es nochmal.",
    retry: "Nochmal versuchen",
    recordStart: "Sprachnachricht aufnehmen",
    recordStop: "Stoppen und senden",
    transcribing: "Höre mir deine Nachricht an…",
    errVoice: "Die Sprachnachricht konnte nicht verstanden werden.",
    errVoiceModel: "Das Sprachmodell kann keine Sprache in Text umwandeln. Trag in OPENROUTER_AUDIO_MODEL ein Speech-to-Text-Modell ein, z. B. openai/whisper-large-v3.",
    errMic: "Kein Zugriff aufs Mikrofon.",
    tools: {
      list_family_members: "Familie nachgeschaut",
      get_week_plan: "Wochenplan angesehen",
      update_day_plan: "Wochenplan geändert",
      set_work_location: "Arbeitsort eingetragen",
      search_recipes: "Rezepte durchsucht",
      get_recipe: "Rezept geöffnet",
      create_recipe: "Rezept gespeichert",
      update_recipe: "Rezept geändert",
      get_calendar: "Kalender angesehen",
      list_tasks: "Aufgaben angesehen",
      create_task: "Aufgabe erstellt",
      update_task: "Aufgabe geändert",
      delete_task: "Aufgabe löschen",
      add_shopping_items: "Auf die Einkaufsliste gesetzt",
      list_shopping_items: "Einkaufsliste angesehen",
      remove_shopping_items: "Von der Einkaufsliste genommen",
      get_personal_profile: "Dein Profil gelesen",
      capture_thoughts: "In deine Todos gespeichert",
      list_personal_todos: "Deine Todos angesehen",
      complete_personal_todos: "Todos abgehakt",
      list_heating_rooms: "Heizung angesehen",
      get_heating_schedule: "Heizplan angesehen",
      set_room_heating: "Heizung ändern",
    },
  },
}

export const translations: Record<string, Translations> = { en, es, de }

export const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  es: "Español",
  de: "Deutsch",
}
