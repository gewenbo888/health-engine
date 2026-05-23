import { Bi } from "./lang";

/* ============================================================
   HERO + TICKER
   ============================================================ */
export const HERO = {
  kicker: { en: "The Health Engine", zh: "健康引擎" },
  title: { en: "Health is not the absence of disease.", zh: "健康，并非疾病的缺席。" },
  title2: { en: "It is balance, in motion.", zh: "它是运动之中的平衡。" },
  lede: {
    en: "The body is not a machine of isolated parts. It is a self-organizing, self-repairing ecosystem of energy, matter and information — and health is what we call it when its many systems hold coordinated balance across time. This is a bilingual atlas of that balance: cells, metabolism, mind, sleep, food, movement, immunity, aging, environment, and the medicine that is learning to read them all at once.",
    zh: "身体不是一台由孤立零件组成的机器。它是一个自组织、自修复的生态系统，由能量、物质与信息构成——而当它众多的系统跨越时间维持着协调的平衡时，我们便称之为健康。这是一部关于那种平衡的双语图集：细胞、代谢、心智、睡眠、食物、运动、免疫、衰老、环境，以及正在学着同时读懂它们的医学。",
  },
  scrollHint: { en: "Descend through the systems", zh: "沿着系统向下" },
};

export const TICKER: Bi[] = [
  { en: "homeostasis", zh: "稳态" },
  { en: "mitochondria", zh: "线粒体" },
  { en: "circadian rhythm", zh: "昼夜节律" },
  { en: "neuroplasticity", zh: "神经可塑性" },
  { en: "gut microbiome", zh: "肠道菌群" },
  { en: "hormesis", zh: "毒物兴奋效应" },
  { en: "immune memory", zh: "免疫记忆" },
  { en: "cellular senescence", zh: "细胞衰老" },
  { en: "allostatic load", zh: "稳态应变负荷" },
  { en: "VO₂ max", zh: "最大摄氧量" },
  { en: "autophagy", zh: "自噬" },
  { en: "evolutionary mismatch", zh: "进化失配" },
  { en: "preventive medicine", zh: "预防医学" },
  { en: "human flourishing", zh: "人类繁盛" },
];

/* ============================================================
   THE TEN SYSTEMS
   ============================================================ */
export type Section = { num: string; id: string; title: Bi; sub: Bi; body: Bi };

export const SECTIONS: Section[] = [
  {
    num: "01", id: "origin",
    title: { en: "The Origin of Health", zh: "健康的起源" },
    sub: { en: "Life evolved repair before it evolved anything else", zh: "生命先进化出修复，才进化出其余一切" },
    body: {
      en: "Health is older than medicine, older than the brain, older than the animal. The first living thing was a chemical system that learned to hold itself together against the slow pull of decay — to import order, export disorder, and repair the damage that physics never stops inflicting. Every mechanism we admire as 'health' — immunity, wound-healing, the stress response, DNA repair, the drive to rest and to feed — is a survival invention billions of years deep, refined by selection because the alternative was dissolution. To understand health is to understand the oldest project in biology: how a fragile pattern persists in a universe that erodes everything.",
      zh: "健康比医学古老，比大脑古老，比动物古老。最早的生命，是一个学会了对抗衰败之缓慢拉扯、以维系自身的化学系统——它输入秩序、输出无序，并修复物理学从不停歇施加的损伤。每一个被我们当作「健康」来赞叹的机制——免疫、伤口愈合、应激反应、DNA 修复、休息与进食的本能——都是一项深达数十亿年的生存发明，被选择所打磨，因为另一种结局只能是解体。理解健康，就是理解生物学中最古老的工程：一个脆弱的模式，如何在一个侵蚀一切的宇宙中持续存在。",
    },
  },
  {
    num: "02", id: "cellular",
    title: { en: "The Cellular & Metabolic Engine", zh: "细胞与代谢引擎" },
    sub: { en: "Health begins as energy, transformed correctly", zh: "健康，始于被正确转化的能量" },
    body: {
      en: "Zoom in far enough and health is metabolism — the controlled burning of food to charge a universal molecular battery, ATP, that powers every contraction, thought, and repair. The work happens inside mitochondria, the cell's power plants, where electrons cascade down a chain and pump the gradient that mints your energy. Trillions of cells run this same chemistry in parallel, each balancing its books second by second. Disease, at its root, is so often a failure of this layer: mitochondria that leak, glucose that no longer enters cells, signals that misfire. Metabolic health — stable energy, clean fuel-switching, low chronic inflammation — is the bedrock on which every other system stands.",
      zh: "放大到足够近，健康就是新陈代谢——对食物的受控燃烧，为一种通用的分子电池 ATP 充电，而它驱动着每一次收缩、思考与修复。这工作发生在线粒体——细胞的发电厂——之内，电子沿着一条链级联跌落，泵出那道为你铸造能量的梯度。数以万亿计的细胞并行运行着同一套化学，各自一秒一秒地平衡着自己的账本。疾病，从根上看，常常正是这一层的失灵：渗漏的线粒体、不再能进入细胞的葡萄糖、错误放电的信号。代谢健康——稳定的能量、干净的燃料切换、低度的慢性炎症——是其余每一个系统赖以站立的基岩。",
    },
  },
  {
    num: "03", id: "neuro",
    title: { en: "The Brain, Nerves & the Mind", zh: "大脑、神经与心智" },
    sub: { en: "There is no physical health without mental health", zh: "没有心理健康，就没有身体健康" },
    body: {
      en: "The nervous system is the body's fastest network — a hundred billion neurons trading electrochemical signals, bathed in neurotransmitters that tune mood, motivation, focus and fear. Dopamine drives pursuit; serotonin steadies; cortisol mobilizes; GABA quiets; oxytocin bonds. The brain rewires itself with use — neuroplasticity — so that attention, stress and habit physically reshape the organ that produces them. And the wiring runs both ways: chronic stress inflames the body, gut microbes alter mood, a racing mind raises blood pressure. Mind and body are not two systems in conversation; they are one system, described at two resolutions. Mental health is not a luxury layered on top of physical health — it is physical health, viewed from the inside.",
      zh: "神经系统是身体最快的网络——上千亿神经元交换着电化学信号，浸泡在调校情绪、动机、专注与恐惧的神经递质之中。多巴胺驱动追逐；血清素令人安定；皮质醇负责动员；GABA 使人平静；催产素带来联结。大脑随使用而重新布线——神经可塑性——于是注意、压力与习惯，会从物理上重塑那个产生它们的器官。而布线是双向的：慢性压力让身体发炎，肠道菌群改变情绪，一颗飞驰的心抬高血压。心与身不是两个在对话的系统；它们是同一个系统，在两种分辨率下被描述。心理健康并非叠加在身体健康之上的奢侈品——它就是身体健康，从内部看见的样子。",
    },
  },
  {
    num: "04", id: "sleep",
    title: { en: "Sleep, Recovery & the Circadian Engine", zh: "睡眠、恢复与昼夜引擎" },
    sub: { en: "The body keeps a clock, and breaks when ignored", zh: "身体走着一座钟，被无视时便会损坏" },
    body: {
      en: "Every cell in you keeps time. A master clock in the brain, entrained by light, conducts a daily symphony of hormones — cortisol rising at dawn to wake you, melatonin at dusk to release you into the dark. Sleep is not downtime; it is the body's maintenance shift. In deep sleep, the brain flushes metabolic waste, consolidates memory, and rebuilds tissue; hormones of growth and repair surge; the immune system files the day's intelligence. Wreck the timing — shift work, late screens, jet lag, chronic short sleep — and the costs compound across metabolism, mood, immunity and lifespan. Modern civilization has, almost by accident, declared war on its own oldest rhythm.",
      zh: "你体内的每一个细胞都在计时。大脑中一座被光所校准的主时钟，指挥着一场每日的激素交响——皮质醇在黎明升起把你唤醒，褪黑素在黄昏将你释放进黑暗。睡眠不是停机；它是身体的维护班次。在深睡中，大脑冲洗代谢废物、巩固记忆、重建组织；生长与修复的激素汹涌而出；免疫系统归档当天的情报。一旦破坏了这套时序——倒班、深夜的屏幕、时差、长期的短睡——代价便会在代谢、情绪、免疫与寿命之间层层叠加。现代文明，几乎是在无意之间，向它自己最古老的节律宣了战。",
    },
  },
  {
    num: "05", id: "nutrition",
    title: { en: "Nutrition & Biological Inputs", zh: "营养与生物输入" },
    sub: { en: "You are built, daily, from what you take in", zh: "你，每天都由你所摄入的东西重建" },
    body: {
      en: "Food is not just fuel; it is information and raw material. Macronutrients supply energy and building blocks; micronutrients act as the cofactors without which the machinery seizes; water is the medium in which all of it happens. But the deepest twist is that you do not eat alone: a few pounds of gut microbes digest what you cannot, manufacture vitamins and neurotransmitters, train your immune system, and speak to your brain. What you feed them, they feed back. Across civilizations, very different diets produced health — the common thread was whole, varied, minimally processed food. Industrial food broke that thread: engineered for shelf life and craving rather than nourishment, it is the largest uncontrolled experiment ever run on the human body.",
      zh: "食物不只是燃料；它是信息，也是原材料。宏量营养素供给能量与建材；微量营养素充当辅因子，缺了它们机器便会卡死；水，则是这一切发生的介质。但最深的转折在于：你并非独自进食——几磅重的肠道微生物，消化你无法消化的东西，制造维生素与神经递质，训练你的免疫系统，并与你的大脑交谈。你喂它们什么，它们便回喂你什么。跨越各个文明，迥异的饮食都曾孕育出健康——共同的线索是完整、多样、极少加工的食物。工业食品扯断了那条线索：为货架寿命与渴求、而非为滋养而设计，它是有史以来在人体上运行的、规模最大的、不受控的实验。",
    },
  },
  {
    num: "06", id: "movement",
    title: { en: "Movement, Exercise & Adaptation", zh: "运动、锻炼与适应" },
    sub: { en: "A body is a system that decays unless it is used", zh: "身体是一个系统，不被使用便会衰退" },
    body: {
      en: "We did not evolve to rest; we evolved to move — to walk, carry, sprint and climb across a demanding world. Movement is a signal, and the body listens: a muscle pulled hard grows back stronger; a bone stressed lays down density; a heart pushed widens its reserve; even the brain, flooded with movement-triggered growth factors, sharpens and stabilizes mood. This is hormesis — a controlled dose of stress that triggers adaptation. Too little and the system atrophies; too much without recovery and it breaks; the right dose, repeated, is among the most powerful medicines known. The modern crisis is not that exercise is hard, but that stillness has become the default, and the body reads stillness as a signal to decline.",
      zh: "我们并非为休息而进化；我们为运动而进化——为在一个严苛的世界里行走、搬运、冲刺与攀爬。运动是一种信号，而身体在聆听：被用力拉扯的肌肉会更强壮地长回来；被施加压力的骨骼会沉积出密度；被推到极限的心脏会拓宽它的储备；甚至大脑，在运动所触发的生长因子中浸润，也会变得敏锐、情绪更稳。这就是毒物兴奋效应——一剂受控的压力，触发适应。太少，系统便萎缩；太多而无恢复，它便损坏；恰当的剂量，反复施加，则是已知最强大的药物之一。现代的危机不在于锻炼很难，而在于静止已成为默认状态，而身体把静止读作了一道衰退的指令。",
    },
  },
  {
    num: "07", id: "immunity",
    title: { en: "Immunity, Aging & Longevity", zh: "免疫、衰老与长寿" },
    sub: { en: "Why we defend, why we wear down, and how slowly", zh: "我们为何防御，为何磨损，以及磨损得有多慢" },
    body: {
      en: "The immune system is a standing army and an intelligence service — an innate force that strikes any intruder in minutes, and an adaptive corps that learns each enemy and remembers it for decades. Its great challenge is discrimination: attack threats, spare the self, then stand down. When it cannot stand down, the smoldering fire of chronic inflammation becomes the common soil of nearly every disease of aging. Aging itself is not one process but a dozen — genomic damage, worn-out cells that refuse to die, exhausted stem cells, mitochondria in decline. The new science of longevity asks a radical question: if aging is a set of mechanisms, it is a set of targets. Not immortality — but more years lived in the full vigor of health.",
      zh: "免疫系统既是一支常备军，也是一个情报机构——先天的力量在数分钟内打击任何入侵者，适应性的兵团则学习每一个敌人，并记住它数十年。它最大的挑战是分辨：攻击威胁，放过自我，然后收兵。当它无法收兵，慢性炎症那阴燃的火，便成了几乎每一种衰老疾病共同的土壤。衰老本身不是一个过程，而是一打——基因组损伤、拒绝死去的衰老细胞、耗竭的干细胞、走向衰退的线粒体。长寿这门新科学，问出了一个激进的问题：如果衰老是一组机制，它就是一组靶点。不是不朽——而是在健康的完整活力中，多活一些年头。",
    },
  },
  {
    num: "08", id: "environment",
    title: { en: "Environment, Technology & Modern Health", zh: "环境、技术与现代健康" },
    sub: { en: "We built a world our biology never met", zh: "我们建起了一个生物本能从未遭遇过的世界" },
    body: {
      en: "Our bodies were tuned by millions of years in a world of scarcity, daylight, movement and small bands. We now live in one of abundance, artificial light, stillness and endless strangers — and the gap between the two is where much of modern sickness lives. This is evolutionary mismatch: traits that were adaptive become liabilities when the environment flips. A sweet tooth that once found rare fruit now meets infinite sugar; a stress response built for a sprinting predator now fires all day at emails; a social brain built for forty faces now scrolls past forty thousand. Pollution, sedentary work, fragmented sleep, processed food and chronic low-grade stress are not separate problems — they are one problem, the body out of register with its world.",
      zh: "我们的身体，被数百万年里一个充满匮乏、日光、运动与小群体的世界所调校。如今我们却生活在一个充满富足、人造光、静止与无尽陌生人的世界——而这两者之间的缝隙，正是现代许多疾病栖身之处。这就是进化失配：曾经具有适应性的特征，当环境翻转时，变成了负债。一副曾用来寻觅稀有果实的甜食偏好，如今撞上了无限的糖；一套为冲刺的猎食者而生的应激反应，如今对着电子邮件整天放电；一颗为四十张面孔而生的社交大脑，如今滑过四万张。污染、久坐的工作、破碎的睡眠、加工食品与慢性低度压力，并非各自独立的问题——它们是同一个问题：身体与它的世界对不上焦。",
    },
  },
  {
    num: "09", id: "aimed",
    title: { en: "AI, Bioengineering & Future Medicine", zh: "AI、生物工程与未来医学" },
    sub: { en: "Medicine is shifting from cure to continuous foresight", zh: "医学，正从治愈转向持续的预见" },
    body: {
      en: "For all of history medicine has been reactive: wait for symptoms, name the disease, intervene late. A new paradigm is forming — predictive, personalized, preventive and continuous. Wearables turn the body into a stream of data; AI learns the patterns of your particular physiology and flags drift years before a diagnosis; a digital twin lets a treatment be simulated before it is tried; genomic medicine reads and, increasingly, edits the source code; engineered cells and tissues promise repair where drugs only manage. The promise is medicine that watches with you, in real time, optimizing for health rather than merely fighting disease. The peril is the same in every powerful technology: surveillance, inequality, and the temptation to optimize a number instead of a life.",
      zh: "纵观历史，医学一直是被动的：等待症状，命名疾病，迟迟才介入。一种新范式正在成形——预测性的、个性化的、预防性的、连续的。可穿戴设备把身体变成一道数据流；AI 学习你独特生理的模式，在确诊之前数年便标记出漂移；数字孪生让一种疗法在被试用之前就先被模拟；基因组医学读取——并日益地，编辑——那段源代码；工程化的细胞与组织，承诺在药物只能管理之处实现修复。它的允诺，是一种与你一同、实时观察的医学，为健康而优化，而非仅仅与疾病搏斗。它的危险，与每一项强大技术别无二致：监控、不平等，以及去优化一个数字、而非一条生命的诱惑。",
    },
  },
  {
    num: "10", id: "unified",
    title: { en: "The Unified Health Model", zh: "统一健康模型" },
    sub: { en: "Health is harmonized adaptation across body, mind, world and time", zh: "健康，是身、心、世界与时间之间的和谐适应" },
    body: {
      en: "Pull every thread together and a single picture emerges. Health is not a state but a dynamic — the running balance of many systems, each adapting, repairing, and signaling to the others, none of them sovereign. Cellular stability, energy efficiency, recovery, immune resilience, nervous-system balance, environmental alignment and psychological integration are not a checklist but a chord: they have to be in tune together. A body, like a civilization, is healthy not when any one part is maximized but when the whole sustains coordinated complexity across time. The deepest definition we can offer is this: health is a system's capacity to keep adapting in harmony with itself, its environment, and the future — and the healthier it is, the more intelligently it can meet whatever reality brings next.",
      zh: "把每一条线索拉到一起，一幅单一的图景便浮现出来。健康不是一种状态，而是一种动态——众多系统持续的平衡，各自适应、修复、并向彼此发出信号，没有哪一个是君主。细胞稳定、能量效率、恢复力、免疫韧性、神经系统平衡、环境对齐与心理整合，不是一张待办清单，而是一组和弦：它们必须一同合调。一具身体，正如一个文明，其健康并不在于任何单一部分被最大化，而在于整体能够跨越时间维系协调的复杂度。我们所能给出的最深定义是：健康，是一个系统与自身、与环境、与未来和谐地持续适应的能力——而它越健康，便越能聪慧地迎接现实接下来带来的一切。",
    },
  },
];

/* ============================================================
   SECTION 1 — EVOLUTION OF BIOLOGICAL RESILIENCE
   (ResilienceTimeline)
   ============================================================ */
export type Epoch = { key: string; era: Bi; name: Bi; gain: Bi; accent: string };
export const RESILIENCE_EPOCHS: Epoch[] = [
  { key: "repair", era: { en: "~3.5 Gya", zh: "约35亿年前" }, name: { en: "Self-repair", zh: "自我修复" }, gain: { en: "The first cells evolve DNA repair and membrane patching — order maintained against entropy.", zh: "最早的细胞进化出 DNA 修复与膜的修补——以秩序对抗熵。" }, accent: "#2fe0a0" },
  { key: "homeo", era: { en: "~2 Gya", zh: "约20亿年前" }, name: { en: "Homeostasis", zh: "稳态" }, gain: { en: "Cells learn to hold internal conditions steady — pH, ions, energy — despite a changing world.", zh: "细胞学会在变动的世界中维持内部条件——pH、离子、能量——的稳定。" }, accent: "#5cebb8" },
  { key: "stress", era: { en: "~1.5 Gya", zh: "约15亿年前" }, name: { en: "Stress response", zh: "应激反应" }, gain: { en: "Heat-shock proteins and antioxidant defenses appear — the deep roots of resilience.", zh: "热休克蛋白与抗氧化防御出现——韧性最深的根。" }, accent: "#42c8ff" },
  { key: "immune", era: { en: "~600 Mya", zh: "约6亿年前" }, name: { en: "Innate immunity", zh: "先天免疫" }, gain: { en: "Multicellular life evolves cells that recognize and destroy invaders and damaged self.", zh: "多细胞生命进化出能识别并摧毁入侵者与受损自我的细胞。" }, accent: "#42c8ff" },
  { key: "adaptive", era: { en: "~500 Mya", zh: "约5亿年前" }, name: { en: "Adaptive immunity", zh: "适应性免疫" }, gain: { en: "Vertebrates gain a memory immune system — learning each pathogen and remembering it.", zh: "脊椎动物获得一套有记忆的免疫系统——学习每一种病原并记住它。" }, accent: "#9d8cff" },
  { key: "heal", era: { en: "~400 Mya", zh: "约4亿年前" }, name: { en: "Wound healing", zh: "伤口愈合" }, gain: { en: "Coordinated clotting, inflammation and regeneration close injuries and rebuild tissue.", zh: "协调的凝血、炎症与再生，封闭创伤并重建组织。" }, accent: "#ff6f7d" },
  { key: "neuro", era: { en: "~500 Mya →", zh: "约5亿年前 →" }, name: { en: "Neural regulation", zh: "神经调节" }, gain: { en: "Nervous systems let an animal sense threat, mobilize, and return to calm — fast, whole-body control.", zh: "神经系统让动物感知威胁、动员、再回归平静——快速的、全身性的控制。" }, accent: "#9d8cff" },
  { key: "social", era: { en: "~2 Mya →", zh: "约200万年前 →" }, name: { en: "Social healing", zh: "社会性疗愈" }, gain: { en: "Humans add care, medicine, shared knowledge — health becomes collective as well as cellular.", zh: "人类加上照护、医药与共享知识——健康，变得既是细胞的，也是集体的。" }, accent: "#ffbcc3" },
];

/* ============================================================
   SECTION 2 — CELLULAR / METABOLIC
   (CellMetabolism)
   ============================================================ */
// the universal energy pipeline of the body
export type MetStep = { stage: Bi; carrier: Bi; note: Bi; accent: string };
export const METABOLIC_PIPELINE: MetStep[] = [
  { stage: { en: "Food", zh: "食物" }, carrier: { en: "carbs · fat · protein", zh: "碳水·脂肪·蛋白" }, note: { en: "Chemical energy locked in molecular bonds enters the body.", zh: "锁在分子键中的化学能进入身体。" }, accent: "#ff6f7d" },
  { stage: { en: "Digestion", zh: "消化" }, carrier: { en: "glucose · fatty acids", zh: "葡萄糖·脂肪酸" }, note: { en: "Broken into simple fuels and absorbed into the blood.", zh: "被分解为简单的燃料，吸收进血液。" }, accent: "#ffbcc3" },
  { stage: { en: "Mitochondria", zh: "线粒体" }, carrier: { en: "electron transport", zh: "电子传递" }, note: { en: "Fuel is oxidized; electrons cascade down a chain, pumping a proton gradient.", zh: "燃料被氧化；电子沿链级联跌落，泵出质子梯度。" }, accent: "#2fe0a0" },
  { stage: { en: "ATP", zh: "ATP" }, carrier: { en: "the cell's battery", zh: "细胞的电池" }, note: { en: "The gradient mints ATP — the universal currency every process spends.", zh: "梯度铸造出 ATP——每个过程都在花费的通用货币。" }, accent: "#5cebb8" },
  { stage: { en: "Work", zh: "做功" }, carrier: { en: "motion · thought · repair", zh: "运动·思考·修复" }, note: { en: "ATP powers muscle, neurons, synthesis, and the endless work of repair.", zh: "ATP 驱动肌肉、神经元、合成，与无尽的修复之功。" }, accent: "#42c8ff" },
  { stage: { en: "Heat", zh: "热" }, carrier: { en: "entropy", zh: "熵" }, note: { en: "Much is lost as warmth — the unavoidable tax of the second law.", zh: "大部分作为温热散失——第二定律不可避免的赋税。" }, accent: "#9d8cff" },
];

// the three energy systems, selected by intensity
export type EnergySystem = { key: string; name: Bi; fuel: Bi; window: Bi; note: Bi; accent: string };
export const ENERGY_SYSTEMS: EnergySystem[] = [
  { key: "pcr", name: { en: "Phosphocreatine", zh: "磷酸肌酸系统" }, fuel: { en: "stored ATP/PCr", zh: "储存的 ATP/PCr" }, window: { en: "0–10 s", zh: "0–10 秒" }, note: { en: "Instant, explosive power — a heavy lift, a sprint start. Tiny tank.", zh: "瞬时、爆发的力量——一次硬拉、一次起跑。油箱极小。" }, accent: "#ff6f7d" },
  { key: "glyc", name: { en: "Glycolytic", zh: "糖酵解系统" }, fuel: { en: "glucose (no O₂)", zh: "葡萄糖（无氧）" }, window: { en: "10 s–2 min", zh: "10 秒–2 分钟" }, note: { en: "Fast but dirty — fuels hard efforts, leaves the burn of lactate.", zh: "快但不干净——为高强度供能，留下乳酸的灼烧。" }, accent: "#9d8cff" },
  { key: "ox", name: { en: "Oxidative", zh: "有氧氧化系统" }, fuel: { en: "fat + glucose + O₂", zh: "脂肪+葡萄糖+氧" }, window: { en: "2 min → hours", zh: "2 分钟 → 数小时" }, note: { en: "Slow, vast, efficient — the engine of endurance and of resting life.", zh: "慢、巨大、高效——耐力与静息生命的引擎。" }, accent: "#2fe0a0" },
];

/* ============================================================
   SECTION 3 — NEURO / MENTAL
   (NeuralMind)
   ============================================================ */
export type Neurochem = { key: string; name: Bi; role: Bi; low: Bi; high: Bi; accent: string };
export const NEUROCHEMS: Neurochem[] = [
  { key: "dopamine", name: { en: "Dopamine", zh: "多巴胺" }, role: { en: "Pursuit, motivation, reward prediction", zh: "追逐、动机、奖赏预测" }, low: { en: "apathy, anhedonia, low drive", zh: "冷漠、快感缺失、动力低下" }, high: { en: "craving, compulsion, restlessness", zh: "渴求、强迫、躁动" }, accent: "#ff6f7d" },
  { key: "serotonin", name: { en: "Serotonin", zh: "血清素" }, role: { en: "Mood, satiety, calm, social rank", zh: "情绪、饱足、平静、社会地位感" }, low: { en: "low mood, anxiety, impulsivity", zh: "情绪低落、焦虑、冲动" }, high: { en: "contentment, steadiness", zh: "满足、安稳" }, accent: "#2fe0a0" },
  { key: "cortisol", name: { en: "Cortisol", zh: "皮质醇" }, role: { en: "The stress hormone — mobilize and alert", zh: "应激激素——动员与警觉" }, low: { en: "fatigue, poor stress tolerance", zh: "疲劳、抗压能力差" }, high: { en: "chronic stress, inflammation, poor sleep", zh: "慢性压力、炎症、睡眠差" }, accent: "#ffbcc3" },
  { key: "gaba", name: { en: "GABA", zh: "γ-氨基丁酸" }, role: { en: "The brain's brake — inhibition, calm", zh: "大脑的刹车——抑制、平静" }, low: { en: "anxiety, racing thoughts, tension", zh: "焦虑、思绪飞驰、紧张" }, high: { en: "sedation, deep relaxation", zh: "镇静、深度放松" }, accent: "#42c8ff" },
  { key: "oxytocin", name: { en: "Oxytocin", zh: "催产素" }, role: { en: "Bonding, trust, connection, safety", zh: "联结、信任、亲密、安全感" }, low: { en: "isolation, disconnection", zh: "孤立、疏离" }, high: { en: "trust, warmth, belonging", zh: "信任、温暖、归属" }, accent: "#9d8cff" },
];

// the mind-body stress loop stages
export type LoopStage = { name: Bi; body: Bi };
export const STRESS_LOOP: LoopStage[] = [
  { name: { en: "Perception", zh: "感知" }, body: { en: "The brain appraises a threat — real or imagined, it cannot tell.", zh: "大脑评估一个威胁——真实或想象，它分辨不出。" } },
  { name: { en: "Activation", zh: "激活" }, body: { en: "Cortisol and adrenaline surge; heart rate, blood sugar and alertness rise.", zh: "皮质醇与肾上腺素激增；心率、血糖与警觉上升。" } },
  { name: { en: "Mobilization", zh: "动员" }, body: { en: "Energy is shunted to muscle and brain; digestion, repair and immunity pause.", zh: "能量被调往肌肉与大脑；消化、修复与免疫暂停。" } },
  { name: { en: "Recovery", zh: "恢复" }, body: { en: "If the threat passes, the system stands down and repairs. This is healthy stress.", zh: "若威胁过去，系统收兵并修复。这是健康的压力。" } },
  { name: { en: "Chronic load", zh: "慢性负荷" }, body: { en: "If it never stands down, the same hormones that saved you begin to corrode you.", zh: "若它从不收兵，那些曾拯救你的激素，便开始腐蚀你。" } },
];

/* ============================================================
   SECTION 4 — SLEEP / CIRCADIAN
   (CircadianClock)
   ============================================================ */
// sleep stages for the hypnogram (level: 0 awake → 4 deep)
export type SleepStage = { key: string; name: Bi; level: number; note: Bi; accent: string };
export const SLEEP_STAGES: SleepStage[] = [
  { key: "wake", name: { en: "Awake", zh: "清醒" }, level: 0, note: { en: "Brief arousals are normal between cycles.", zh: "周期之间短暂的觉醒是正常的。" }, accent: "#ffbcc3" },
  { key: "rem", name: { en: "REM", zh: "快速眼动" }, level: 1, note: { en: "Dreaming, memory integration, emotional processing.", zh: "做梦、记忆整合、情绪加工。" }, accent: "#9d8cff" },
  { key: "n1", name: { en: "Light N1", zh: "浅睡 N1" }, level: 2, note: { en: "The drift from waking into sleep.", zh: "从清醒滑入睡眠的过渡。" }, accent: "#42c8ff" },
  { key: "n2", name: { en: "Light N2", zh: "浅睡 N2" }, level: 3, note: { en: "Spindles fire; the body cools and slows.", zh: "纺锤波放电；身体降温、减速。" }, accent: "#5cebb8" },
  { key: "n3", name: { en: "Deep N3", zh: "深睡 N3" }, level: 4, note: { en: "Slow waves; growth hormone, repair, brain waste clearance.", zh: "慢波；生长激素、修复、脑废物清除。" }, accent: "#2fe0a0" },
];

// the night: a sequence of stage levels (one bar per ~30 min, 8 hours)
export const HYPNOGRAM: number[] = [0, 2, 3, 4, 4, 3, 1, 2, 3, 4, 3, 1, 2, 3, 3, 1, 2, 2, 1, 0, 1, 2, 1, 0];

// 24-hour circadian markers (hour 0–24, each a labeled event)
export type CircMarker = { hour: number; label: Bi; accent: string };
export const CIRCADIAN_MARKERS: CircMarker[] = [
  { hour: 2, label: { en: "Deepest sleep · repair", zh: "最深睡眠·修复" }, accent: "#2fe0a0" },
  { hour: 4.5, label: { en: "Lowest body temp", zh: "体温最低" }, accent: "#42c8ff" },
  { hour: 6.5, label: { en: "Melatonin stops · cortisol rises", zh: "褪黑素停止·皮质醇上升" }, accent: "#ffbcc3" },
  { hour: 10, label: { en: "Peak alertness", zh: "警觉高峰" }, accent: "#5cebb8" },
  { hour: 15, label: { en: "Best coordination · reaction", zh: "最佳协调·反应" }, accent: "#42c8ff" },
  { hour: 18.5, label: { en: "Highest blood pressure", zh: "血压最高" }, accent: "#ff6f7d" },
  { hour: 21, label: { en: "Melatonin begins · wind down", zh: "褪黑素开始·准备入睡" }, accent: "#9d8cff" },
];

// what sleep does, by function
export type SleepFunction = { name: Bi; note: Bi; accent: string };
export const SLEEP_FUNCTIONS: SleepFunction[] = [
  { name: { en: "Memory", zh: "记忆" }, note: { en: "The day's learning is replayed and filed into long-term storage.", zh: "当天的学习被回放，归档进长期存储。" }, accent: "#9d8cff" },
  { name: { en: "Immunity", zh: "免疫" }, note: { en: "Immune cells multiply and immune memory is consolidated.", zh: "免疫细胞增殖，免疫记忆被巩固。" }, accent: "#42c8ff" },
  { name: { en: "Repair", zh: "修复" }, note: { en: "Growth hormone surges; tissue is rebuilt and the brain is cleaned.", zh: "生长激素激增；组织被重建，大脑被清洗。" }, accent: "#2fe0a0" },
  { name: { en: "Hormones", zh: "激素" }, note: { en: "Appetite, stress and metabolic hormones are reset to baseline.", zh: "食欲、压力与代谢激素被重置回基线。" }, accent: "#ffbcc3" },
  { name: { en: "Emotion", zh: "情绪" }, note: { en: "REM sleep defuses the emotional charge of memories.", zh: "快速眼动睡眠拆解记忆的情绪荷电。" }, accent: "#ff6f7d" },
];

/* ============================================================
   SECTION 5 — NUTRITION / MICROBIOME
   (MicrobiomeEcosystem)
   ============================================================ */
export type Macro = { key: string; name: Bi; role: Bi; accent: string };
export const MACROS: Macro[] = [
  { key: "carb", name: { en: "Carbohydrate", zh: "碳水化合物" }, role: { en: "Fast fuel; quality and dose decide whether it heals or harms.", zh: "快速燃料；质量与剂量，决定它是治愈还是伤害。" }, accent: "#42c8ff" },
  { key: "fat", name: { en: "Fat", zh: "脂肪" }, role: { en: "Dense energy, cell membranes, hormones, brain structure.", zh: "高密度能量、细胞膜、激素、大脑结构。" }, accent: "#ffbcc3" },
  { key: "protein", name: { en: "Protein", zh: "蛋白质" }, role: { en: "Building blocks for tissue, enzymes, immunity and repair.", zh: "组织、酶、免疫与修复的建材。" }, accent: "#ff6f7d" },
  { key: "fiber", name: { en: "Fiber", zh: "膳食纤维" }, role: { en: "Indigestible by you — but the staple food of your microbiome.", zh: "你无法消化——却是你菌群的主食。" }, accent: "#2fe0a0" },
  { key: "micro", name: { en: "Micronutrients", zh: "微量营养素" }, role: { en: "Vitamins and minerals: the cofactors without which the machinery seizes.", zh: "维生素与矿物质：缺了它们机器便卡死的辅因子。" }, accent: "#9d8cff" },
];

// dietary patterns across civilizations (diversity 0–100 drives the microbiome viz)
export type DietPattern = { key: string; name: Bi; note: Bi; diversity: number; accent: string };
export const DIET_PATTERNS: DietPattern[] = [
  { key: "hunter", name: { en: "Hunter-gatherer", zh: "狩猎采集" }, note: { en: "Wild, seasonal, fibrous, hugely varied — the diet our microbiome evolved with.", zh: "野生、应季、富含纤维、极度多样——我们菌群与之共同进化的饮食。" }, diversity: 95, accent: "#2fe0a0" },
  { key: "med", name: { en: "Mediterranean", zh: "地中海" }, note: { en: "Plants, olive oil, fish, ferments — one of the best-studied longevity diets.", zh: "植物、橄榄油、鱼、发酵物——研究最充分的长寿饮食之一。" }, diversity: 82, accent: "#5cebb8" },
  { key: "east", name: { en: "Traditional East Asian", zh: "传统东亚" }, note: { en: "Rice, vegetables, soy and ferments; tea; modest portions.", zh: "米、蔬菜、大豆与发酵物；茶；适度的份量。" }, diversity: 78, accent: "#42c8ff" },
  { key: "western", name: { en: "Industrial Western", zh: "工业化西方" }, note: { en: "Refined, processed, sugar-dense, low-fiber — engineered for craving, not health.", zh: "精制、加工、高糖、低纤维——为渴求而非健康而设计。" }, diversity: 38, accent: "#ffbcc3" },
  { key: "ultra", name: { en: "Ultra-processed", zh: "超加工" }, note: { en: "Maximal palatability, minimal fiber; the harshest test our biology has faced.", zh: "极致的适口性，极少的纤维；我们生物本能面临过的最严苛考验。" }, diversity: 22, accent: "#ff6f7d" },
];

/* ============================================================
   SECTION 6 — MOVEMENT / EXERCISE
   (ExerciseAdaptation)
   ============================================================ */
// what movement adapts, across the body (value = relative responsiveness 0–100)
export type Adaptation = { name: Bi; note: Bi; value: number; accent: string };
export const EXERCISE_ADAPTATIONS: Adaptation[] = [
  { name: { en: "Muscle", zh: "肌肉" }, note: { en: "Fibers tear and rebuild stronger and larger.", zh: "纤维撕裂，再更强更大地重建。" }, value: 90, accent: "#ff6f7d" },
  { name: { en: "Heart", zh: "心脏" }, note: { en: "Stroke volume and cardiac reserve expand.", zh: "每搏输出量与心脏储备扩大。" }, value: 85, accent: "#ffbcc3" },
  { name: { en: "Mitochondria", zh: "线粒体" }, note: { en: "Number and efficiency rise — more aerobic engines.", zh: "数量与效率上升——更多的有氧引擎。" }, value: 92, accent: "#2fe0a0" },
  { name: { en: "Bone", zh: "骨骼" }, note: { en: "Loading signals cells to lay down density.", zh: "负荷信号让细胞沉积出密度。" }, value: 70, accent: "#42c8ff" },
  { name: { en: "Brain", zh: "大脑" }, note: { en: "BDNF surges; mood, memory and focus sharpen.", zh: "BDNF 激增；情绪、记忆与专注变得敏锐。" }, value: 80, accent: "#9d8cff" },
  { name: { en: "Metabolism", zh: "代谢" }, note: { en: "Insulin sensitivity and fuel-switching improve.", zh: "胰岛素敏感性与燃料切换改善。" }, value: 88, accent: "#5cebb8" },
];

// the hormesis dose-response curve points (dose 0–100 → benefit), plus zone labels
export type DoseZone = { key: string; name: Bi; range: [number, number]; note: Bi; accent: string };
export const DOSE_ZONES: DoseZone[] = [
  { key: "atrophy", name: { en: "Disuse", zh: "废用" }, range: [0, 20], note: { en: "Too little load — muscle, bone and heart quietly decline.", zh: "负荷太少——肌肉、骨骼与心脏悄然衰退。" }, accent: "#637168" },
  { key: "optimal", name: { en: "Adaptive", zh: "适应" }, range: [20, 75], note: { en: "The sweet spot — stress that triggers growth and repair.", zh: "甜蜜点——触发生长与修复的压力。" }, accent: "#2fe0a0" },
  { key: "overtrain", name: { en: "Overreach", zh: "过度" }, range: [75, 100], note: { en: "Too much without recovery — injury, fatigue, breakdown.", zh: "太多而无恢复——损伤、疲劳、崩溃。" }, accent: "#ff6f7d" },
];

/* ============================================================
   SECTION 7 — IMMUNITY / AGING / LONGEVITY
   (ImmuneAging)
   ============================================================ */
export type ImmuneArm = { key: string; name: Bi; speed: Bi; note: Bi; accent: string };
export const IMMUNE_ARMS: ImmuneArm[] = [
  { key: "barrier", name: { en: "Barriers", zh: "屏障" }, speed: { en: "constant", zh: "持续" }, note: { en: "Skin, mucus, acid, microbiome — most threats never get in.", zh: "皮肤、黏液、酸、菌群——多数威胁根本进不来。" }, accent: "#5cebb8" },
  { key: "innate", name: { en: "Innate", zh: "先天" }, speed: { en: "minutes–hours", zh: "数分钟–数小时" }, note: { en: "Macrophages and neutrophils strike any intruder fast, without memory.", zh: "巨噬细胞与中性粒细胞迅速打击任何入侵者，没有记忆。" }, accent: "#42c8ff" },
  { key: "adaptive", name: { en: "Adaptive", zh: "适应性" }, speed: { en: "days", zh: "数天" }, note: { en: "T and B cells learn the specific enemy and build precise weapons.", zh: "T 细胞与 B 细胞学习特定的敌人，造出精确的武器。" }, accent: "#9d8cff" },
  { key: "memory", name: { en: "Memory", zh: "记忆" }, speed: { en: "years–decades", zh: "数年–数十年" }, note: { en: "A subset remembers, so the next encounter is crushed in hours.", zh: "一部分细胞记住，于是下一次遭遇在数小时内被碾碎。" }, accent: "#2fe0a0" },
];

// hallmarks of aging (ring)
export type Hallmark = { name: Bi; note: Bi };
export const AGING_HALLMARKS: Hallmark[] = [
  { name: { en: "Genomic instability", zh: "基因组不稳定" }, note: { en: "DNA damage accumulates faster than repair.", zh: "DNA 损伤累积快于修复。" } },
  { name: { en: "Telomere attrition", zh: "端粒磨损" }, note: { en: "Chromosome caps shorten with each division.", zh: "染色体末端帽随每次分裂而缩短。" } },
  { name: { en: "Epigenetic drift", zh: "表观遗传漂移" }, note: { en: "The pattern of gene expression loses its tune.", zh: "基因表达的模式逐渐失调。" } },
  { name: { en: "Loss of proteostasis", zh: "蛋白稳态丧失" }, note: { en: "Misfolded proteins build up and clog cells.", zh: "错误折叠的蛋白堆积，堵塞细胞。" } },
  { name: { en: "Nutrient-sensing fault", zh: "营养感知失调" }, note: { en: "The pathways that read food and growth misfire.", zh: "读取食物与生长的通路错误放电。" } },
  { name: { en: "Mitochondrial decline", zh: "线粒体衰退" }, note: { en: "The cell's power plants leak and weaken.", zh: "细胞的发电厂渗漏、衰弱。" } },
  { name: { en: "Cellular senescence", zh: "细胞衰老" }, note: { en: "Worn-out cells refuse to die and inflame their neighbors.", zh: "耗损的细胞拒绝死去，并使邻居发炎。" } },
  { name: { en: "Stem-cell exhaustion", zh: "干细胞耗竭" }, note: { en: "The body's repair reserve runs dry.", zh: "身体的修复储备见底。" } },
  { name: { en: "Chronic inflammation", zh: "慢性炎症" }, note: { en: "A low fire smolders in every tissue — 'inflammaging'.", zh: "一团低火在每一处组织中阴燃——「炎症性衰老」。" } },
];

// longevity interventions (under study)
export type Longevity = { name: Bi; mech: Bi; accent: string };
export const LONGEVITY_LEVERS: Longevity[] = [
  { name: { en: "Caloric restriction", zh: "热量限制" }, mech: { en: "Triggers repair and autophagy by easing nutrient-sensing pressure.", zh: "通过缓解营养感知压力，触发修复与自噬。" }, accent: "#2fe0a0" },
  { name: { en: "Senolytics", zh: "祛衰老细胞药物" }, mech: { en: "Drugs that clear senescent cells, lifting the inflammatory load.", zh: "清除衰老细胞、减轻炎症负荷的药物。" }, accent: "#42c8ff" },
  { name: { en: "Reprogramming", zh: "重编程" }, mech: { en: "Partially resetting a cell's epigenetic age toward youth.", zh: "把细胞的表观遗传年龄部分重置，朝向年轻。" }, accent: "#9d8cff" },
  { name: { en: "mTOR / rapamycin", zh: "mTOR / 雷帕霉素" }, mech: { en: "Dialing down a growth pathway extends healthspan in animals.", zh: "调低一条生长通路，在动物中延长了健康寿命。" }, accent: "#ffbcc3" },
  { name: { en: "Exercise + sleep", zh: "运动 + 睡眠" }, mech: { en: "The only proven, universal levers — slow nearly every hallmark at once.", zh: "唯一被证明、普适的杠杆——同时减缓几乎每一项标志。" }, accent: "#ff6f7d" },
];

/* ============================================================
   SECTION 8 — ENVIRONMENT / MISMATCH
   (EvolutionaryMismatch)
   ============================================================ */
export type MismatchPair = { topic: Bi; ancestral: Bi; modern: Bi; cost: Bi; accent: string };
export const MISMATCH_PAIRS: MismatchPair[] = [
  { topic: { en: "Sugar", zh: "糖" }, ancestral: { en: "Rare ripe fruit, hard to find", zh: "稀有的熟果，难以寻得" }, modern: { en: "Infinite cheap sugar, engineered", zh: "无限廉价的糖，被精心设计" }, cost: { en: "Obesity, diabetes, fatty liver", zh: "肥胖、糖尿病、脂肪肝" }, accent: "#ff6f7d" },
  { topic: { en: "Movement", zh: "运动" }, ancestral: { en: "Miles walked daily to survive", zh: "为生存每日行走数英里" }, modern: { en: "Sitting as the default state", zh: "久坐成为默认状态" }, cost: { en: "Heart disease, frailty, low mood", zh: "心脏病、虚弱、情绪低落" }, accent: "#2fe0a0" },
  { topic: { en: "Light", zh: "光" }, ancestral: { en: "Sun by day, fire and dark by night", zh: "白日有阳，夜里有火与黑暗" }, modern: { en: "Bright screens at midnight", zh: "午夜里明亮的屏幕" }, cost: { en: "Disrupted sleep, metabolic harm", zh: "睡眠紊乱、代谢损害" }, accent: "#42c8ff" },
  { topic: { en: "Stress", zh: "压力" }, ancestral: { en: "Acute, brief, physical threats", zh: "急性、短暂、身体性的威胁" }, modern: { en: "Chronic, abstract, all-day", zh: "慢性、抽象、整日不息" }, cost: { en: "Anxiety, inflammation, burnout", zh: "焦虑、炎症、倦怠" }, accent: "#ffbcc3" },
  { topic: { en: "Society", zh: "社群" }, ancestral: { en: "A stable band of ~40 known faces", zh: "约40张熟悉面孔的稳定小群" }, modern: { en: "Thousands of strangers, online", zh: "成千上万的陌生人，在线上" }, cost: { en: "Loneliness, comparison, isolation", zh: "孤独、比较、隔离" }, accent: "#9d8cff" },
  { topic: { en: "Food", zh: "食物" }, ancestral: { en: "Whole, varied, minimally changed", zh: "完整、多样、极少被改变" }, modern: { en: "Ultra-processed, fiber-stripped", zh: "超加工、被剥去纤维" }, cost: { en: "Microbiome collapse, inflammation", zh: "菌群崩溃、炎症" }, accent: "#5cebb8" },
];

/* ============================================================
   SECTION 9 — AI / FUTURE MEDICINE
   (FutureMedicine)
   ============================================================ */
export type Future = { name: Bi; horizon: Bi; desc: Bi; accent: string };
export const FUTURE_MED: Future[] = [
  { name: { en: "AI diagnostics", zh: "AI 诊断" }, horizon: { en: "now → near", zh: "当下 → 近期" }, desc: { en: "Models read scans, signals and records, catching patterns and drift the eye misses.", zh: "模型读取影像、信号与病历，捕捉肉眼错过的模式与漂移。" }, accent: "#42c8ff" },
  { name: { en: "Wearable streams", zh: "可穿戴数据流" }, horizon: { en: "now", zh: "当下" }, desc: { en: "Continuous heart, sleep, glucose and movement data turn the body into a live signal.", zh: "心率、睡眠、血糖与运动的连续数据，把身体变成一道实时信号。" }, accent: "#2fe0a0" },
  { name: { en: "Personalized medicine", zh: "个性化医疗" }, horizon: { en: "emerging", zh: "新兴" }, desc: { en: "Therapy tuned to your genome, microbiome and physiology — not the population average.", zh: "为你的基因组、菌群与生理量身调校的疗法——而非人群平均。" }, accent: "#9d8cff" },
  { name: { en: "Digital twin", zh: "数字孪生" }, horizon: { en: "emerging", zh: "新兴" }, desc: { en: "A living simulation of your body lets a treatment be tested before it is tried on you.", zh: "你身体的活体模拟，让一种疗法在用于你之前先被检验。" }, accent: "#42c8ff" },
  { name: { en: "Gene & cell editing", zh: "基因与细胞编辑" }, horizon: { en: "early", zh: "早期" }, desc: { en: "Rewriting source code and engineering cells to repair what drugs can only manage.", zh: "改写源代码、工程化细胞，修复药物只能管理之处。" }, accent: "#ff6f7d" },
  { name: { en: "Neural interfaces", zh: "神经接口" }, horizon: { en: "frontier", zh: "前沿" }, desc: { en: "Direct links to the nervous system to restore movement, sense, and regulation.", zh: "与神经系统的直接连接，以恢复运动、感觉与调节。" }, accent: "#9d8cff" },
];

// the AI health dashboard tiles (self-contained demo metrics)
export type Vital = { key: string; label: Bi; value: string; unit: Bi; status: "good" | "watch" | "alert"; trend: number[] };
export const DASH_VITALS: Vital[] = [
  { key: "hrv", label: { en: "HRV", zh: "心率变异性" }, value: "68", unit: { en: "ms", zh: "毫秒" }, status: "good", trend: [52, 55, 60, 58, 64, 66, 68] },
  { key: "rhr", label: { en: "Resting HR", zh: "静息心率" }, value: "54", unit: { en: "bpm", zh: "次/分" }, status: "good", trend: [60, 59, 58, 57, 56, 55, 54] },
  { key: "sleep", label: { en: "Sleep", zh: "睡眠" }, value: "7.4", unit: { en: "h", zh: "小时" }, status: "watch", trend: [6.2, 7.1, 6.8, 7.5, 6.9, 7.2, 7.4] },
  { key: "glucose", label: { en: "Glucose", zh: "血糖" }, value: "92", unit: { en: "mg/dL", zh: "毫克/分升" }, status: "good", trend: [98, 96, 95, 93, 94, 92, 92] },
  { key: "vo2", label: { en: "VO₂ max", zh: "最大摄氧量" }, value: "48", unit: { en: "ml/kg/min", zh: "毫升/千克/分" }, status: "good", trend: [44, 45, 45, 46, 47, 47, 48] },
  { key: "inflam", label: { en: "Inflammation", zh: "炎症" }, value: "0.8", unit: { en: "mg/L CRP", zh: "毫克/升 CRP" }, status: "watch", trend: [1.4, 1.2, 1.1, 0.9, 1.0, 0.9, 0.8] },
];

/* ============================================================
   SECTION 10 — UNIFIED MODEL: BIG QUESTIONS
   ============================================================ */
export type BigQ = { q: Bi; lens: Bi };
export const BIG_QUESTIONS: BigQ[] = [
  { q: { en: "Is health a state, or a rate of adaptation?", zh: "健康，是一种状态，还是一种适应的速率？" }, lens: { en: "Resilience science: what matters is how fast you return to balance.", zh: "韧性科学：要紧的是你回归平衡有多快。" } },
  { q: { en: "Can the mind heal — or harm — the body directly?", zh: "心智能否直接疗愈——或伤害——身体？" }, lens: { en: "Psychoneuroimmunology: thought, stress and belief move real biology.", zh: "心理神经免疫学：思想、压力与信念，会推动真实的生物学。" } },
  { q: { en: "Is aging a disease we can treat?", zh: "衰老，是一种我们可以治疗的疾病吗？" }, lens: { en: "Geroscience: target the shared mechanisms, not each disease alone.", zh: "老年科学：瞄准共同的机制，而非各个孤立的疾病。" } },
  { q: { en: "How much of health is written in the genes?", zh: "健康有多少，写在基因里？" }, lens: { en: "Most chronic disease risk is shaped by environment and behavior.", zh: "多数慢性病风险，由环境与行为塑造。" } },
  { q: { en: "Can data optimize a life, or only a number?", zh: "数据能优化一条生命，还是只能优化一个数字？" }, lens: { en: "The metric is not the meaning; Goodhart haunts every wearable.", zh: "指标不等于意义；古德哈特定律萦绕着每一只手环。" } },
  { q: { en: "Where does a healthy body end and a healthy world begin?", zh: "健康的身体止于何处，健康的世界始于何处？" }, lens: { en: "One Health: human, animal and planetary health are one system.", zh: "全健康：人、动物与行星的健康，是同一个系统。" } },
];

/* ============================================================
   META-MODEL — HEALTH CAPACITY (7 terms)
   Health Capacity = Cellular Stability + Energy Efficiency + Recovery
   + Immune Resilience + Nervous-System Balance + Environmental Alignment
   + Psychological Integration
   (HealthCapacityModel — interactive radar)
   ============================================================ */
export type Capacity = { sym: string; name: Bi; gloss: Bi; depleted: number; baseline: number; optimized: number };
export const CAPACITIES: Capacity[] = [
  { sym: "C", name: { en: "Cellular Stability", zh: "细胞稳定" }, gloss: { en: "Healthy cells, clean DNA, low senescent burden.", zh: "健康的细胞、洁净的 DNA、低衰老细胞负荷。" }, depleted: 30, baseline: 62, optimized: 90 },
  { sym: "E", name: { en: "Energy Efficiency", zh: "能量效率" }, gloss: { en: "Stable metabolism, fit mitochondria, clean fuel-switching.", zh: "稳定的代谢、健康的线粒体、干净的燃料切换。" }, depleted: 35, baseline: 58, optimized: 92 },
  { sym: "R", name: { en: "Recovery Capacity", zh: "恢复能力" }, gloss: { en: "Deep sleep, repair, and the speed of return to baseline.", zh: "深度睡眠、修复，以及回归基线的速度。" }, depleted: 28, baseline: 60, optimized: 88 },
  { sym: "I", name: { en: "Immune Resilience", zh: "免疫韧性" }, gloss: { en: "Strong defense, low chronic inflammation, sharp memory.", zh: "强大的防御、低度慢性炎症、敏锐的记忆。" }, depleted: 33, baseline: 64, optimized: 86 },
  { sym: "N", name: { en: "Nervous-System Balance", zh: "神经系统平衡" }, gloss: { en: "Calm baseline, good vagal tone, easy stress recovery.", zh: "平静的基线、良好的迷走张力、轻松的压力恢复。" }, depleted: 26, baseline: 55, optimized: 89 },
  { sym: "V", name: { en: "Environmental Alignment", zh: "环境对齐" }, gloss: { en: "Light, food, movement and rhythm matched to biology.", zh: "光、食物、运动与节律，与生物本能相匹配。" }, depleted: 31, baseline: 52, optimized: 87 },
  { sym: "P", name: { en: "Psychological Integration", zh: "心理整合" }, gloss: { en: "Meaning, connection, regulation, and coherent self.", zh: "意义、联结、调节，与连贯的自我。" }, depleted: 34, baseline: 59, optimized: 91 },
];

export type Profile = { key: "depleted" | "baseline" | "optimized"; name: Bi; note: Bi };
export const PROFILES: Profile[] = [
  { key: "depleted", name: { en: "Depleted", zh: "耗竭" }, note: { en: "Systems out of balance — poor sleep, chronic stress, mismatch.", zh: "系统失衡——睡眠差、慢性压力、失配。" } },
  { key: "baseline", name: { en: "Typical", zh: "典型" }, note: { en: "An ordinary modern profile — functional, but far from its ceiling.", zh: "一个普通的现代档案——尚能运转，但远未触及上限。" } },
  { key: "optimized", name: { en: "Harmonized", zh: "和谐" }, note: { en: "Systems in tune — the chord, not any single maximized note.", zh: "系统合调——是和弦，而非任何单一被最大化的音符。" } },
];

/* ============================================================
   RECURSIVE HEALTH ENGINE — one principle, every scale
   balance → adaptation → repair, from molecule to future self
   (HealthRecursionSim)
   ============================================================ */
export type RecursionLayer = { k: string; name: Bi; scale: Bi; move: Bi; color: string };
export const RECURSION_LAYERS: RecursionLayer[] = [
  { k: "molecule", name: { en: "Molecules", zh: "分子" }, scale: { en: "10⁻⁹ m · DNA, proteins", zh: "10⁻⁹ 米 · DNA、蛋白" }, move: { en: "Damage is detected and repaired; the source code is proofread, base by base.", zh: "损伤被侦测并修复；源代码被逐个碱基地校对。" }, color: "#2fe0a0" },
  { k: "organelle", name: { en: "Organelles", zh: "细胞器" }, scale: { en: "10⁻⁶ m · mitochondria", zh: "10⁻⁶ 米 · 线粒体" }, move: { en: "Power plants are built, tuned, and recycled to keep energy clean.", zh: "发电厂被建造、调校、回收，以保持能量洁净。" }, color: "#5cebb8" },
  { k: "cell", name: { en: "Cells", zh: "细胞" }, scale: { en: "10⁻⁵ m · homeostasis", zh: "10⁻⁵ 米 · 稳态" }, move: { en: "Each cell balances its books — import order, export disorder, repair, or die cleanly.", zh: "每个细胞平衡账本——输入秩序、输出无序、修复，或干净地死去。" }, color: "#42c8ff" },
  { k: "tissue", name: { en: "Tissues & organs", zh: "组织与器官" }, scale: { en: "10⁻³–10⁰ m · systems", zh: "10⁻³–10⁰ 米 · 系统" }, move: { en: "Cells cooperate; organs specialize; the body coordinates them into one economy.", zh: "细胞协作；器官分工；身体把它们协调成一个经济体。" }, color: "#9d8cff" },
  { k: "immune", name: { en: "Immunity", zh: "免疫" }, scale: { en: "whole-body defense", zh: "全身防御" }, move: { en: "A distributed army patrols, learns, remembers, and stands down when the threat clears.", zh: "一支分布式的军队巡逻、学习、记忆，并在威胁消退时收兵。" }, color: "#42c8ff" },
  { k: "mind", name: { en: "Mind & emotion", zh: "心智与情绪" }, scale: { en: "~20 W · neurons", zh: "约 20 瓦 · 神经元" }, move: { en: "The nervous system senses, regulates, and rewires — mood as whole-body chemistry.", zh: "神经系统感知、调节、重新布线——情绪即全身化学。" }, color: "#9d8cff" },
  { k: "behavior", name: { en: "Behavior", zh: "行为" }, scale: { en: "days · habits", zh: "天 · 习惯" }, move: { en: "Sleep, food, movement and stress become the daily inputs that build or erode the body.", zh: "睡眠、食物、运动与压力，成为塑造或侵蚀身体的每日输入。" }, color: "#5cebb8" },
  { k: "environment", name: { en: "Environment", zh: "环境" }, scale: { en: "world · rhythm", zh: "世界 · 节律" }, move: { en: "Light, climate, society and food shape biology — alignment heals, mismatch sickens.", zh: "光、气候、社群与食物塑造生物学——对齐则疗愈，失配则致病。" }, color: "#ffbcc3" },
  { k: "lifespan", name: { en: "Lifespan", zh: "寿命" }, scale: { en: "decades · aging", zh: "数十年 · 衰老" }, move: { en: "Balance held across a lifetime is health; its slow loss is aging — and now a target.", zh: "跨越一生维持的平衡即是健康；它的缓慢丧失即是衰老——而如今已成靶点。" }, color: "#ff6f7d" },
  { k: "future", name: { en: "Future human", zh: "未来人类" }, scale: { en: "AI · bioengineering", zh: "AI · 生物工程" }, move: { en: "Continuous data, edited genes and engineered tissue extend the engine beyond its evolved limits.", zh: "连续的数据、编辑的基因与工程化的组织，把引擎拓展到其进化极限之外。" }, color: "#42c8ff" },
];
