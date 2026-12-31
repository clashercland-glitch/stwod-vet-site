"""Public-facing educational descriptions, based on veterinary guidelines."""
WSAVA="https://wsava.org/global-guidelines/vaccination-guidelines/"
AAHA="https://www.aaha.org/resources/why-are-regular-veterinary-visits-important/"
AVMA="https://avma.org/resources/pet-owners/emergencycare/first-aid-tips-pet-owners"

def link(url,label):return f'<a class="source-link" href="{url}" target="_blank" rel="noopener noreferrer">{label}</a>'
def check(title,description):return f'<article class="included-card"><span class="included-check" aria-hidden="true">✓</span><div><h3>{title}</h3><p>{description}</p></div></article>'
def checklist(items):return '<div class="included-grid">'+''.join(check(*item) for item in items)+'</div>'
def panel(title,intro,items,source=None):
 return f'<section class="section included-section"><div class="shell"><div class="section-header"><div><div class="label">Подробности</div><h2>{title}</h2></div><p>{intro}</p></div>{checklist(items)}'+(f'<p class="clinical-note">Состав приёма зависит от состояния и назначения врача. {source}</p>' if source else '')+'</div></section>'

def vaccination():
 return f'''<section class="section included-section vaccine-section" id="vaccines"><div class="shell"><div class="section-header"><div><div class="label">Виды прививок</div><h2>От чего защищают вакцины</h2></div><p>Выберите питомца. Это перечень инфекций, а не схема вакцинации или сведения о наличии препаратов.</p></div><div class="vaccine-tabs" role="group" aria-label="Виды вакцин по питомцу"><button class="vaccine-tab active" type="button" aria-pressed="true" aria-controls="vaccines-dog" data-vaccine="dog">Для собак</button><button class="vaccine-tab" type="button" aria-pressed="false" aria-controls="vaccines-cat" data-vaccine="cat">Для кошек</button></div><div class="vaccine-panel" id="vaccines-dog"><div class="vaccine-columns"><article class="vaccine-card"><span class="vaccine-tag">Основные</span><h3>Защита от распространённых инфекций</h3><ul><li><b>Чума плотоядных</b><span>Вирусная инфекция, поражающая различные системы организма.</span></li><li><b>Парвовирусный энтерит</b><span>Особенно опасен для непривитых щенков.</span></li><li><b>Аденовирусная инфекция</b><span>Включает защиту от инфекционного гепатита собак.</span></li></ul></article><article class="vaccine-card"><span class="vaccine-tag accent">С учётом региона и образа жизни</span><h3>Другие важные прививки</h3><ul><li><b>Бешенство</b><span>Особенно важно там, где инфекция распространена; учитываются местные правила.</span></li><li><b>Лептоспироз</b><span>В эндемичных районах при наличии подходящих вакцин.</span></li><li><b>Бордетеллёз и парагрипп</b><span>Дополнительная защита у собак с риском контакта с инфекцией, например при групповом содержании.</span></li></ul></article></div></div><div class="vaccine-panel" id="vaccines-cat"><div class="vaccine-columns"><article class="vaccine-card"><span class="vaccine-tag">Основные</span><h3>Базовая защита</h3><ul><li><b>Панлейкопения</b><span>Опасная вирусная инфекция кошек.</span></li><li><b>Калицивирусная инфекция</b><span>Может поражать ротовую полость и дыхательные пути.</span></li><li><b>Герпесвирусная инфекция (ринотрахеит)</b><span>Одна из причин инфекций верхних дыхательных путей.</span></li></ul></article><article class="vaccine-card"><span class="vaccine-tag accent">С учётом региона и образа жизни</span><h3>Другие важные прививки</h3><ul><li><b>Бешенство</b><span>Учитываются распространённость инфекции и местные правила.</span></li><li><b>Вирусный лейкоз (FeLV)</b><span>Особенно для молодых кошек и животных с риском контакта в регионах, где инфекция распространена; перед вакцинацией проводят тест.</span></li><li><b>Хламидиоз</b><span>Дополнительно при определённых рисках по оценке врача.</span></li></ul></article></div></div><p class="clinical-note">Ветеринар определяет подходящие вакцины, время и порядок вакцинации после осмотра, с учётом возраста, истории прививок, состояния здоровья и региона. Конкретный препарат и его наличие уточняют в реальной клинике. Источник: {link(WSAVA,"WSAVA, рекомендации по вакцинации (2024)")}. </p></div></section>'''

EXAM=[
("История здоровья","Обсудим возраст, питание, активность, привычки, перенесённые болезни, жалобы и текущие лекарства."),
("Общее состояние","Взвешивание, оценка упитанности, активности и признаков боли; измерение основных показателей состояния по необходимости."),
("Глаза, уши, нос и пасть","Осмотр слизистых, зубов и дёсен; проверка видимых признаков воспаления."),
("Кожа и шерсть","Осмотр кожи, шерсти и наружных изменений."),
("Сердце и дыхание","Ветеринар оценивает пульс и дыхание, прослушивает сердце и лёгкие."),
("Живот, суставы и лимфоузлы","Пальпация и осмотр по состоянию питомца; обсуждение дальнейших действий.")
]
DIAG=[
("Лабораторные анализы","Анализы крови и мочи по назначению врача; исследования выбираются под конкретный вопрос."),
("Обследования по показаниям","Направление на УЗИ, рентген или другие исследования при необходимости."),
("Разбор результатов","Объяснение показателей простыми словами и рекомендации по следующим шагам."),
("Повторный контроль","Если требуется, врач согласует сроки наблюдения и дальнейших исследований.")
]
DENT=[
("Осмотр полости рта","Врач оценит видимые изменения зубов, дёсен и слизистой."),
("Обсуждение жалоб","Выясним, есть ли изменения аппетита, дискомфорт и затруднения при еде."),
("План обследования и ухода","Врач определяет, нужны ли дополнительные процедуры или обследования."),
("Рекомендации владельцу","После осмотра обсуждаются подходящие меры ухода и сроки контроля.")
]

def extra(s):
 if s=="exam":return panel("Что входит в первичный приём","Комплексный осмотр и обсуждение здоровья питомца. Анализы и процедуры не входят автоматически.",EXAM,link(AAHA,"AAHA: что включает ветеринарный осмотр"))
 if s=="vaccination":return vaccination()
 if s=="diagnostics":return panel("Какие обследования могут понадобиться","Конкретный список назначает ветеринар после знакомства с питомцем.",DIAG,link(AAHA,"AAHA: роль регулярного осмотра и исследований"))
 if s=="dentistry":return panel("Что входит в консультацию","Начинаем с осмотра, не назначая процедуры заранее.",DENT,link(AAHA,"AAHA: осмотр здоровья питомца"))
 return ""

def emergency(prefix=""):
 return f'''<aside class="emergency-alert" role="note"><span class="emergency-symbol" aria-hidden="true">!</span><div><strong>Срочно нужна помощь питомцу?</strong><p>Если тяжело дышит, потерял сознание, сильно кровоточит, начались судороги или есть подозрение на отравление, немедленно свяжитесь с ближайшей действующей ветеринарной клиникой. Не ждите онлайн-записи. Этот сайт — демонстрационный и помощь не оказывает.</p></div><a class="emergency-link" href="{prefix}services/urgent.html">Что делать при срочном обращении</a></aside>'''

def urgent_body():
 return f'''<section class="detail-hero urgent-hero"><div class="shell"><nav class="crumb" aria-label="Хлебные крошки"><a href="../index.html">Главная</a><span>/</span><span>Срочная помощь</span></nav><div class="detail-grid"><div><div class="label">Когда нельзя ждать</div><h1>Срочная помощь питомцу</h1><p class="lead">Для внезапного ухудшения состояния нужна быстрая оценка ветеринара. При угрозе жизни не ждите ответа через интернет.</p><a class="button urgent-button" href="../index.html?priority=urgent&amp;service=exam#booking">Посмотреть приоритетную запись (демо)</a></div><aside class="detail-aside urgent-aside"><div class="emergency-symbol" aria-hidden="true">!</div><h3>Обратитесь в действующую клинику</h3><p>При тяжёлом состоянии позвоните в ближайшую ветеринарную клинику, работающую сейчас, или в круглосуточное отделение. Этот демонстрационный сайт не принимает пациентов, звонки или заявки.</p></aside></div></div></section><section class="section urgent-signs"><div class="shell"><div class="section-header"><div><div class="label">Признаки опасного состояния</div><h2>Когда помощь нужна немедленно</h2></div><p>Список не исчерпывающий: при резком ухудшении самочувствия свяжитесь с ветеринаром.</p></div>{checklist([("Трудно дышит","Выраженное затруднение дыхания или удушье."),("Потеря сознания или судороги","Питомец теряет сознание, не реагирует или появляются судороги."),("Сильное кровотечение","Обильная кровь, тяжёлая травма или признаки шока."),("Подозрение на отравление","Питомец съел или контактировал с потенциально опасным веществом.")])}<p class="clinical-note">Источник: {link(AVMA,"AVMA: помощь владельцам в экстренных ситуациях")}. Информация не заменяет очную оценку ветеринарного специалиста.</p></div></section><section class="section other"><div class="shell"><div class="section-header"><div><div class="label">Как работает приоритет в демо</div><h2>Отдельный путь срочного обращения</h2></div></div><div class="visit-grid"><article><span class="visit-count">01</span><h3>Выбрать срочное обращение</h3><p>Интерфейс выделяет срочную заявку отдельно от плановой.</p></article><article><span class="visit-count">02</span><h3>Приём по степени тяжести</h3><p>В реальной клинике приоритет определяет медицинский сотрудник, а не порядок отправки формы.</p></article><article><span class="visit-count">03</span><h3>Связаться с клиникой</h3><p>Этот прототип не посылает заявку. Не ждите ответа; при опасных признаках обратитесь за помощью сразу.</p></article></div></div></section>'''
