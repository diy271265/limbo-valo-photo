# 我的摄影空间

极简风格的静态摄影作品展示页面。

## 文件结构

```
my_project/
├── index.html      # 页面主体结构
├── style.css       # 样式表
├── image/          # 存放照片的目录
└── README.md
```

## 使用方式

直接用浏览器打开 `index.html` 即可预览。

### 添加照片

将图片文件放入 `image/` 目录，然后修改 `index.html` 中的 `.photo-placeholder`，替换为 `<img>` 标签：

```html
<div class="photo-card">
  <img src="image/your-photo.jpg" alt="照片描述">
  <p class="photo-caption">作品标题</p>
</div>
```

同时在 `style.css` 中将 `.photo-placeholder` 改为对 `img` 的样式：

```css
.photo-card img {
  width: 100%;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  display: block;
}
```

## 设计规格

| 项目 | 值 |
|------|----|
| 背景色 | `#1e1e1e` 深灰 |
| 导航栏背景 | `#141414` |
| 字体 | PingFang SC / Microsoft YaHei |
| 布局 | CSS Grid，最小列宽 320px |
