# Mr.limbo & Miss shelly 的奇妙历险

个人摄影作品集网站，基于 Leaflet 世界地图交互导航的旅行相册。

## 项目结构

```
limbo-valo/
├── index.html               # 首页 — 交互式世界地图入口
├── pages/                   # 城市相册页面
│   ├── jiuzhaigou.html      #   九寨沟
│   ├── lijiang.html         #   丽江
│   ├── sanya.html           #   三亚
│   ├── yantai.html          #   烟台
│   ├── nanjing.html         #   南京
│   ├── yangzhou.html        #   扬州
│   └── suzhou.html          #   苏州
├── assets/
│   ├── css/
│   │   └── style.css        #   全局样式（所有城市页共享）
│   ├── js/
│   │   └── main.js          #   全局脚本（画廊滚动、FLIP动画、色彩提取）
│   └── image/               #   按城市分文件夹
│       ├── jiuzhaigou/
│       ├── lijiang/
│       ├── sanya/
│       ├── yantai/
│       ├── nanjing/
│       ├── yangzhou/
│       └── suzhou/
└── README.md
```

## 技术栈

| 层级 | 技术 |
|------|------|
| 地图 | Leaflet.js + OpenStreetMap 瓦片 |
| 布局 | CSS Flexbox（左右分栏，自适应） |
| 动画 | CSS clip-path（文字揭示）+ FLIP（图片展开） |
| 色彩 | Canvas 像素采样提取照片主色调 |
| 字体 | Google Fonts（Ma Shan Zheng 书法体 + 系统宋体） |
| 图片 | WebP 格式，lazy loading |

## 功能特性

- **地图导航**：世界地图可拖拽缩放，城市图钉点击跳转
- **文字动画**：地区介绍从左到右逐行渐显（CSS clip-path）
- **自由滑动画廊**：鼠标滚轮控制水平滚动，同时展示 3 张照片
- **圆点指示器**：当前可见照片对应的圆点高亮
- **FLIP 展开动画**：点击照片 1s 展开至全屏，0.5s 回缩至原位
- **主色调提取**：Canvas 分析照片像素，自动设置左侧面板背景色

## 本地预览

```bash
# 任意 HTTP 服务器均可
node -e "require('http').createServer((r,s)=>{let p=require('path').join(__dirname,r.url==='/'?'index.html':r.url);require('fs').readFile(p,(e,d)=>{if(e){s.writeHead(404);s.end('404')}else{let x=require('path').extname(p).slice(1),m={html:'text/html',css:'text/css',js:'application/javascript',webp:'image/webp',png:'image/png',svg:'image/svg+xml'};s.writeHead(200,{'Content-Type':m[x]||'text/plain'});s.end(d)}})}).listen(3000,()=>console.log('http://localhost:3000'))"
```
