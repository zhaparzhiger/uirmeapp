export const languages = {
  ru: "Русский",
  kk: "Қазақша",
} as const

export type Language = keyof typeof languages

export const translations = {
  ru: {
    // Navigation
    dashboard: "Панель управления",
    schools: "Школы",
    reports: "Отчеты",
    attendance: "Посещаемость",
    profile: "Профиль",
    logout: "Выйти",

    // Auth
    login: "Войти",
    register: "Регистрация",
    email: "Email",
    password: "Пароль",
    confirmPassword: "Подтвердите пароль",
    fullName: "Полное имя",
    role: "Роль",
    school: "Школа",
    loginButton: "Войти в систему",
    registerButton: "Зарегистрироваться",

    // Roles
    regionalAdmin: "Региональный администратор",
    districtAdmin: "Районный администратор",
    schoolAdmin: "Школьный администратор",
    teacher: "Тренер/Учитель",
    parent: "Родитель",

    // Dashboard
    totalStudents: "Всего учеников",
    totalTeachers: "Всего тренеров",
    totalSchools: "Всего школ",
    attendanceRate: "Процент посещаемости",

    // QR System
    generateQR: "Генерировать QR-код",
    scanQR: "Сканировать QR-код",
    qrCode: "QR-код",
    validUntil: "Действителен до",

    // Attendance
    present: "Присутствует",
    absent: "Отсутствует",
    excused: "Уважительная причина",
    reason: "Причина",
    date: "Дата",
    student: "Ученик",
    group: "Группа",

    // Reports
    attendanceReport: "Отчет по посещаемости",
    exportExcel: "Экспорт в Excel",
    exportPDF: "Экспорт в PDF",
    filterByDate: "Фильтр по дате",
    filterByGroup: "Фильтр по группе",

    // Common
    save: "Сохранить",
    cancel: "Отмена",
    delete: "Удалить",
    edit: "Редактировать",
    add: "Добавить",
    search: "Поиск",
    loading: "Загрузка...",
    error: "Ошибка",
    success: "Успешно",

    // Messages
    loginSuccess: "Успешный вход в систему",
    loginError: "Ошибка входа в систему",
    qrGenerated: "QR-код успешно сгенерирован",
    attendanceMarked: "Посещаемость отмечена",

    // App Info
    appName: "Uirme",
    appDescription: "Система учета посещаемости спортивных секций и кружков",
    features: "Возможности",
    about: "О системе",
    contact: "Контакты",
    startWork: "Начать работу",
    viewDemo: "Посмотреть демо",
    featuresObject: {
      qrScanning: "QR-сканирование с геолокацией",
      multiLevel: "Многоуровневые админ-панели",
      reports: "Отчеты и статистика",
      parentAccess: "Доступ для родителей",
    },

    // Features descriptions
    qrScanning: "QR-сканирование",
    qrScanningDescription: "Быстрая отметка присутствия с помощью уникальных QR-кодов для каждого ученика",
    geolocation: "Геолокация",
    geolocationDescription: "Контроль местоположения при отметке посещаемости для предотвращения мошенничества",
    analytics: "Аналитика",
    analyticsDescription: "Подробная статистика посещаемости с фильтрами по периодам и группам",
    multiLevelAccess: "Многоуровневый доступ",
    multiLevelAccessDescription: "Разграничение прав для администраторов школ, районов и областей",
    reportsDescription: "Экспорт отчетов в Excel и PDF форматах для администрации",
    notifications: "Уведомления",
    notificationsDescription: "Автоматические уведомления родителям о пропусках занятий",
  },
  kk: {
    // Navigation
    dashboard: "Басқару панелі",
    schools: "Мектептер",
    reports: "Есептер",
    attendance: "Қатысу",
    profile: "Профиль",
    logout: "Шығу",

    // Auth
    login: "Кіру",
    register: "Тіркелу",
    email: "Email",
    password: "Құпия сөз",
    confirmPassword: "Құпия сөзді растау",
    fullName: "Толық аты",
    role: "Рөлі",
    school: "Мектеп",
    loginButton: "Жүйеге кіру",
    registerButton: "Тіркелу",

    // Roles
    regionalAdmin: "Аймақтық әкімші",
    districtAdmin: "Аудандық әкімші",
    schoolAdmin: "Мектеп әкімшісі",
    teacher: "Жаттықтырушы/Мұғалім",
    parent: "Ата-ана",

    // Dashboard
    totalStudents: "Барлық оқушылар",
    totalTeachers: "Барлық жаттықтырушылар",
    totalSchools: "Барлық мектептер",
    attendanceRate: "Қатысу пайызы",

    // QR System
    generateQR: "QR-код жасау",
    scanQR: "QR-код сканерлеу",
    qrCode: "QR-код",
    validUntil: "Жарамдылық мерзімі",

    // Attendance
    present: "Қатысты",
    absent: "Қатыспады",
    excused: "Дәлелді себеп",
    reason: "Себебі",
    date: "Күні",
    student: "Оқушы",
    group: "Топ",

    // Reports
    attendanceReport: "Қатысу есебі",
    exportExcel: "Excel-ге экспорт",
    exportPDF: "PDF-ке экспорт",
    filterByDate: "Күн бойынша сүзгі",
    filterByGroup: "Топ бойынша сүзгі",

    // Common
    save: "Сақтау",
    cancel: "Болдырмау",
    delete: "Жою",
    edit: "Өңдеу",
    add: "Қосу",
    search: "Іздеу",
    loading: "Жүктелуде...",
    error: "Қате",
    success: "Сәтті",

    // Messages
    loginSuccess: "Жүйеге сәтті кіру",
    loginError: "Жүйеге кіру қатесі",
    qrGenerated: "QR-код сәтті жасалды",
    attendanceMarked: "Қатысу белгіленді",

    // App Info
    appName: "Uirme",
    appDescription: "Спорт секциялары мен үйірмелердің қатысуын есепке алу жүйесі",
    features: "Мүмкіндіктер",
    about: "Жүйе туралы",
    contact: "Байланыс",
    startWork: "Жұмысты бастау",
    viewDemo: "Демоны көру",
    featuresObject: {
      qrScanning: "Геолокациямен QR-сканерлеу",
      multiLevel: "Көп деңгейлі админ панельдер",
      reports: "Есептер мен статистика",
      parentAccess: "Ата-аналар үшін қол жетімділік",
    },

    // Features descriptions
    qrScanning: "QR-сканерлеу",
    qrScanningDescription: "Әр оқушы үшін бірегей QR-кодтар арқылы жылдам қатысуды белгілеу",
    geolocation: "Геолокация",
    geolocationDescription: "Алаяқтықты болдырмау үшін қатысуды белгілеу кезінде орынды бақылау",
    analytics: "Аналитика",
    analyticsDescription: "Кезеңдер мен топтар бойынша сүзгілермен қатысудың толық статистикасы",
    multiLevelAccess: "Көп деңгейлі қол жетімділік",
    multiLevelAccessDescription: "Мектеп, аудан және облыс әкімшілері үшін құқықтарды бөлу",
    reportsDescription: "Әкімшілік үшін Excel және PDF форматтарында есептерді экспорттау",
    notifications: "Хабарландырулар",
    notificationsDescription: "Сабақтарды өткізіп алу туралы ата-аналарға автоматты хабарландырулар",
  },
} as const

export type TranslationKey = keyof typeof translations.ru
