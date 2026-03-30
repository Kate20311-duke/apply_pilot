# 设计系统文档：高阶编辑感体验指南 (ApplyPilot)

作为设计团队的视觉准则，本系统旨在超越“标准 UI”的平庸感，为求职者打造一个如同顶级生产力工具（如 Linear 或 Stripe）般的专业环境。我们不只是在构建一个工具，而是在创造一个**智能助手**的数字人格。

---

## 1. 创意北极星：数字策展人 (The Digital Curator)

本系统的核心视觉理念是“数字策展人”。求职申请往往是混乱且充满压力的，我们的设计通过**极简的层次结构**、**意图明确的留白**以及**非对称的排版布局**，将复杂的数据转化为清晰、权威的视觉流。

*   **打破模板感**：拒绝使用生硬的分割线，利用背景色块的微妙推移（Tonal Shifting）来界定空间。
*   **智能感呈现**：通过毛玻璃质感（Glassmorphism）和流动的光影微动效，暗示 AI 的后台运作。

---

## 2. 色彩系统 (Colors)

我们采用 Material Design 风格的令牌系统，但赋予其更具“社论感”的运用方式。

### 核心色板
- **Primary (#0050CB / #0066FF)**: 科技蓝。代表权威与效率，仅用于核心行动点。
- **Surface & Background**: 使用 `#F9F9FF` (Surface) 作为基底，配合 `Surface-Container` 系列实现“纸张叠放”的效果。

### 关键原则
- **“零线条”法则**：严禁使用 1px 实体边框进行大面积区域分割。必须通过背景色深度（如在 `surface` 上叠放 `surface-container-low`）来定义边界。
- **层级嵌套**：将 UI 视为多层毛玻璃或高级纸张的堆叠。最底层为 `surface`，核心内容区使用 `surface-container-lowest` (纯白) 以突出显示。
- **签名纹理**：在主要的 CTA 按钮或 Hero 区域，允许使用从 `primary` 到 `primary_container` 的极细微渐变，增加视觉的“灵魂”与高级感。

---

## 3. 字形系统 (Typography)

我们使用 **Inter** 搭配 **PingFang SC**。通过极大的字阶对比来建立权威感。

| 级别 | 令牌 | 尺寸 | 逻辑与性格 |
| :--- | :--- | :--- | :--- |
| **Display** | `display-lg` | 3.5rem | 用于数据大屏或欢迎语，展现极致的现代感。 |
| **Headline** | `headline-sm` | 1.5rem | 用于模块标题，加粗处理，强调信息的绝对优先级。 |
| **Title** | `title-md` | 1.125rem | 用于卡片标题，确保在中等信息密度下的可读性。 |
| **Body** | `body-md` | 0.875rem | 正文内容，使用 `on_surface_variant` (#424656) 降低视觉压力。 |
| **Label** | `label-sm` | 0.6875rem | 用于标签和辅助说明，全大写或微调字间距。 |

---

## 4. 深度与高度 (Elevation & Depth)

拒绝传统的脏灰色投影，转而使用**环境光模拟**。

- **阶梯式层级 (Tonal Layering)**：
  - 底层：`surface` (#F9F9FF)
  - 容器：`surface-container-low` (#F1F3FF)
  - 浮动卡片：`surface-container-lowest` (#FFFFFF)
- **弥散投影 (Ambient Shadows)**：仅在需要浮动的元素（如 Modal 或 Dropdown）上使用。参数：`0 8px 32px rgba(20, 27, 43, 0.04)`。投影颜色必须带有 `on_surface` 的色调。
- **模糊边界 (Glassmorphism)**：对于侧边栏或顶部导航，使用 `surface` 色彩配合 12px 的 `backdrop-blur`，让背景色彩透出，消除界面的厚重感。
- **幽灵边框 (Ghost Border)**：若必须使用边框，必须将 `outline_variant` 的透明度降至 10%-20%。禁止出现 100% 不透明的高反差线条。

---

## 5. 组件规范 (Components)

### 按钮 (Buttons)
- **Primary**: 使用 `primary` 填充，圆角 `xl` (0.75rem)。悬停时增加微小的阴影而非变色。
- **Secondary**: 仅使用 `surface-container-high` 背景，无边框。
- **Padding**: 左右间距遵循 `spacing-6` (1.3rem)，保持呼吸感。

### 卡片与列表 (Cards & Lists)
- **禁用分割线**：严禁在列表项之间使用水平分割线。
- **间距界定**：使用 `spacing-4` 或 `spacing-5` 的垂直留白，结合 `surface` 切换来区分内容块。
- **交互**：鼠标悬停在列表项上时，背景色切换至 `surface-container-high`。

### 输入字段 (Input Fields)
- **状态说明**：默认状态使用 `surface-container-low`，聚焦时边框转化为 `primary`，并伴随 4px 的 `primary-fixed` 扩散光晕。
- **圆角**：统一使用 `lg` (0.5rem)。

### AI 智能组件 (AI Signature)
- **AI 建议 Chip**: 使用 `secondary_container` 背景，配合极细微的闪烁动画，暗示后台算法的实时处理。

---

## 6. 执行准则：Do's and Don'ts

### ✅ 建议做的 (Do's)
- **保持非对称性**：在仪表盘设计中，允许左侧信息密度高于右侧，创造如同艺术杂志般的排版感。
- **使用大量负空间**：让核心招聘状态（如“面试中”）周围拥有足够的 `spacing-8` 留白。
- **微动效**：所有的状态切换（Hover, Active）应使用 `cubic-bezier(0.4, 0, 0.2, 1)` 曲线，时长控制在 200ms。

### ❌ 禁止做的 (Don'ts)
- **禁止过度装饰**：不要使用任何非功能性的图标或插画，所有视觉元素必须服务于“效率”。
- **禁止纯黑文本**：永远不要使用 `#000000`，使用 `on_background` (#141B2B) 保持柔和。
- **禁止直角**：除了极小的像素级元素，所有容器必须遵循 12px 圆角逻辑，以中和科技感的冷峻。

---

> “设计不是为了填满空间，而是为了通过空间的流转，指引用户的视线到达目的地。” 
> —— 请以此为准则，构建 ApplyPilot 的每一个像素。