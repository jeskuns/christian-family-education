// 家庭教育资源数据
// 书籍分类
const CATEGORIES = {
  children: { name: "儿童教育", icon: "🌱", color: "#4c9a6f" },
  youth: { name: "青少年教育", icon: "🔥", color: "#d9803a" },
  parent: { name: "父母角色", icon: "🤝", color: "#3f7fb0" },
  grace: { name: "信仰与恩典", icon: "✝️", color: "#9b6cc4" },
};

// 书籍清单（file 为相对于网站根目录的真实文件名）
const BOOKS = [
  { id: 1, title: "给他们恩典", author: "伊利斯·菲茨帕特里克、杰西卡·汤普森", file: "books/001 《给他们恩典》伊利斯菲茨帕特里克 杰西卡汤普森.mobi", format: "mobi", category: "grace", desc: "以福音为中心，提醒父母先领受恩典，再以恩典待儿女。" },
  { id: 2, title: "教育七律", author: "", file: "books/002 《教育七律》.pdf", format: "pdf", category: "children", desc: "揭示教导与学习的七个基本定律，是古典教育的经典基础。" },
  { id: 3, title: "为孩子立界限", author: "", file: "books/003 《为孩子立界限》.pdf", format: "pdf", category: "children", desc: "帮助父母建立健康界限，培养孩子自律与责任。" },
  { id: 4, title: "作个责无旁贷的爸爸", author: "约翰·麦克阿瑟", file: "books/004 《作个责无旁贷的爸爸》约翰·麦克阿瑟.epub", format: "epub", category: "parent", desc: "呼吁父亲在家庭中承担属灵与情感带领的责任。" },
  { id: 5, title: "做你儿女的好父母", author: "", file: "books/005 《做你儿女的好父母》.pdf", format: "pdf", category: "children", desc: "从圣经视角探讨父母在儿女生命中的角色与责任。" },
  { id: 6, title: "做儿女心管家（上册）", author: "", file: "books/006 《做儿女心管家》上册.pdf", format: "pdf", category: "children", desc: "系统讲解以心为本的教养理念（上册）。" },
  { id: 7, title: "做儿女心管家（下册）", author: "", file: "books/007 《做儿女心管家》下册.pdf", format: "pdf", category: "children", desc: "系统讲解以心为本的教养理念（下册）。" },
  { id: 8, title: "写给主的儿女", author: "尤珍妮·柏拉丝", file: "books/008 《写给主的儿女》尤珍妮 柏拉丝.pdf", format: "pdf", category: "grace", desc: "写给年轻基督徒的生命与信仰劝勉。" },
  { id: 9, title: "按照圣经教导子女", author: "刘志雄", file: "books/009 《按照圣经教导子女》刘志雄.epub", format: "epub", category: "children", desc: "刘志雄牧师按圣经原则系统教导子女的经典之作。" },
  { id: 10, title: "如何培养儿女的敬虔确信", author: "", file: "books/010 《如何培养儿女的敬虔确信》.pdf", format: "pdf", category: "children", desc: "探讨如何在家庭中建立儿女真实的信仰确信。" },
  { id: 11, title: "子女心，父母情", author: "特里普", file: "books/011 《子女心，父母情》特里普.epub", format: "epub", category: "children", desc: "特里普经典，聚焦“心”的教养而非外在行为。" },
  { id: 12, title: "孩子如何思考", author: "艾莉森·高普尼克", file: "books/012 《孩子如何思考》艾莉森·高普尼克.epub", format: "epub", category: "children", desc: "从发展心理学看儿童的认知与思维成长。" },
  { id: 13, title: "对悖逆儿女的劝勉", author: "", file: "books/013 《对悖逆儿女的劝勉》.pdf", format: "pdf", category: "grace", desc: "针对悖逆儿女的温柔劝勉与回归之路。" },
  { id: 14, title: "当以嘴亲子", author: "陈锦友", file: "books/014 《当以嘴亲子》陈锦友.pdf", format: "pdf", category: "parent", desc: "强调以言语祝福与建立亲密亲子关系。" },
  { id: 15, title: "怎样成为儿女的避难所", author: "", file: "books/015 《怎样成为儿女的避难所》.pdf", format: "pdf", category: "children", desc: "帮助父母成为孩子安全与依靠的港湾。" },
  { id: 16, title: "按照圣经教养子女（教师版）", author: "", file: "books/016 《按照圣经教养子女》教师版.pdf", format: "pdf", category: "children", desc: "面向主日学／小组带领者的教养教材。" },
  { id: 17, title: "教养儿女的秘诀", author: "苏绯云", file: "books/017 《教养儿女的秘诀》苏绯云.epub", format: "epub", category: "children", desc: "苏绯云博士分享科学结合信仰的教养秘诀。" },
  { id: 18, title: "教养儿女的秘诀", author: "何仲柯", file: "books/018 《教养儿女的秘诀》何仲柯.epub", format: "epub", category: "children", desc: "何仲柯医生从医学与信仰角度谈教养。" },
  { id: 19, title: "陶塑子女心", author: "泰德·特里普", file: "books/019 《陶塑子女心》泰德·特里普.epub", format: "epub", category: "children", desc: "泰德·特里普经典，以福音塑造儿女内心的教养指南。" },
  { id: 20, title: "陶塑子女心（第二版）", author: "泰德·特里普", file: "books/020 《陶塑子女心》泰德·特里普(第二版).epub", format: "epub", category: "children", desc: "泰德·特里普经典《陶塑子女心》（第二版）。" },
  { id: 21, title: "父母之道", author: "", file: "books/021 《父母之道》.pdf", format: "pdf", category: "parent", desc: "概括父母在信仰与家庭中当行的道路。" },
  { id: 22, title: "祝福儿女之道", author: "", file: "books/022 《祝福儿女之道》.pdf", format: "pdf", category: "grace", desc: "学习按圣经为儿女带来真实而长远的祝福。" },
  { id: 24, title: "照圣经为青少年祷告", author: "裘蒂·柏恩特", file: "books/024 《照圣经为青少年祷告》裘蒂柏恩特.pdf", format: "pdf", category: "youth", desc: "为青春期儿女的祷告指南，伴你每日托付。" },
  { id: 25, title: "读懂青春期孩子的心", author: "", file: "books/025 《读懂青春期孩子的心》.pdf", format: "pdf", category: "youth", desc: "帮助父母理解青春期孩子的内心世界。" },
  { id: 26, title: "倾听家暴少年心", author: "", file: "books/026 《倾听家暴少年心》.pdf", format: "pdf", category: "youth", desc: "关注受家暴影响少年的心理与重建之路。" },
  { id: 27, title: "如何说少年才会听", author: "", file: "books/027 《如何说少年才会听》.pdf", format: "pdf", category: "youth", desc: "改善与青少年沟通的实用方法。" },
  { id: 28, title: "怎样更懂我", author: "", file: "books/028 《怎样更懂我》.pdf", format: "pdf", category: "youth", desc: "增进亲子之间彼此理解的桥梁。" },
  { id: 29, title: "教养青少年的十大错误", author: "", file: "books/029 《教养青少年的十大错误》第二版.pdf", format: "pdf", category: "youth", desc: "列出并规避青少年教养中的常见错误。" },
  { id: 30, title: "玩出品格力", author: "", file: "books/030 《玩出品格力》.pdf", format: "pdf", category: "children", desc: "通过游戏在家庭中培养孩童的品格。" },
  { id: 31, title: "璞玉待琢", author: "", file: "books/031 《璞玉待琢》.pdf", format: "pdf", category: "children", desc: "看待孩子如璞玉，需要耐心与智慧雕琢。" },
  { id: 32, title: "伴青少年度过挣扎期", author: "", file: "books/032 《伴青少年度过挣扎期》.pdf", format: "pdf", category: "youth", desc: "陪伴青少年走过信仰与成长的挣扎期。" },
  { id: 33, title: "再思青少年牧养", author: "", file: "books/033 《再思青少年牧养》.pdf", format: "pdf", category: "youth", desc: "从教会角度反思青少年牧养的策略。" },
  { id: 34, title: "原来是这YUNONG", author: "", file: "books/034 《原来是这YUNONG》青少年牧养故事.pdf", format: "pdf", category: "youth", desc: "真实的青少年牧养故事集，温暖而深刻。" },
  { id: 35, title: "牧養新世代", author: "", file: "books/035 《牧養新世代》青少年.pdf", format: "pdf", category: "youth", desc: "面向青少年世代的牧养实务分享。" },
  { id: 36, title: "让青少年到我这里来", author: "", file: "books/036 《让青少年到我这里来》.pdf", format: "pdf", category: "youth", desc: "探讨如何吸引青少年来到信仰群体之中。" },
  { id: 37, title: "问出好问题", author: "", file: "books/037 《问出好问题》.pdf", format: "pdf", category: "youth", desc: "学习用提问引导青少年思考与对话。" },
  { id: 38, title: "青少年当趁着年轻将最好的献给主", author: "", file: "books/038 《青少年当趁着年轻将最好的献给主》.pdf", format: "pdf", category: "youth", desc: "呼召青少年将青春最美好的献给主。" },
  { id: 39, title: "青少年事工", author: "", file: "books/039 《青少年事工》.pdf", format: "pdf", category: "youth", desc: "青少年事工的建立与运作指南。" },
  { id: 40, title: "青少年的压力我懂", author: "", file: "books/040 《青少年的压力我懂》.pdf", format: "pdf", category: "youth", desc: "理解与疏导青少年所面临的压力。" },
  { id: 41, title: "青春的契机", author: "", file: "books/041 《青春的契机》.pdf", format: "pdf", category: "youth", desc: "把握青春关键期的教养与陪伴。" },
  { id: 42, title: "以家庭为本的青少年事工", author: "马可·德夫里斯", file: "books/042 《以家庭为本的青少年事工》马可▪德夫里斯.pdf", format: "pdf", category: "youth", desc: "强调以家庭为中心的青少年事工理念。" },
];

// 课程清单（page 为图文导读页，files 为可下载讲义）
const COURSES = [
  {
    id: "children",
    title: "亲子教育课程 · 儿童篇",
    cover: "🌱",
    page: "courses/course-children.html",
    desc: "面向 0–10 岁儿童父母的五课系统课程，含带领者手册与来宾手册，适合小组或家庭共学。",
    files: [
      { name: "带领者手册", file: "courses/亲子教育课程——儿童篇/亲子教育课程——儿童篇（带领者手册）.pdf" },
      { name: "来宾手册 · 正文", file: "courses/亲子教育课程——儿童篇/来宾手册/正-RTF.rtf" },
      { name: "来宾手册 · 附录", file: "courses/亲子教育课程——儿童篇/来宾手册/反-RTF.rtf" },
      { name: "来宾手册 · 封面", file: "courses/亲子教育课程——儿童篇/来宾手册/封面.pdf" },
      { name: "来宾手册 · 封底", file: "courses/亲子教育课程——儿童篇/来宾手册/封底.pdf" },
    ],
  },
  {
    id: "youth",
    title: "亲子教育课程 · 青少年篇",
    cover: "🔥",
    page: "courses/course-teens.html",
    desc: "面向 11–18 岁青少年父母的五课系统课程，帮助父母从掌控者转变为孩子的顾问与同伴。",
    files: [
      { name: "带领者手册", file: "courses/亲子教育课程——青少年篇/亲子教育课程——青少年篇（带领者手册）.pdf" },
      { name: "来宾手册 · 正文", file: "courses/亲子教育课程——青少年篇/来宾手册/正-RTF.rtf" },
      { name: "来宾手册 · 附录", file: "courses/亲子教育课程——青少年篇/来宾手册/反-RTF.rtf" },
      { name: "来宾手册 · 封面", file: "courses/亲子教育课程——青少年篇/来宾手册/封面.pdf" },
      { name: "来宾手册 · 封底", file: "courses/亲子教育课程——青少年篇/来宾手册/封底.pdf" },
    ],
  },
  {
    id: "chance",
    title: "青春的契机",
    cover: "🌟",
    page: "courses/course-chance.html",
    desc: "保罗·区普作品，三部十三章，把握青春关键成长窗口的教养与陪伴指南。",
    files: [
      { name: "《青春的契机》保罗区普（docx）", file: "courses/青春的契机/《青春的契机》保罗区普.docx" },
      { name: "青春的契机（pdf）", file: "courses/青春的契机/青春的契机56009kb.pdf" },
    ],
  },
];

// 讲座清单
const LECTURES = [
  {
    id: 1,
    title: "AI时代下的家庭教育",
    desc: "探讨人工智能浪潮中，家庭如何守住教育的本质与亲子关系的温度。",
    file: "lectures/AI时代下的家庭教育.mp4",
  },
];
