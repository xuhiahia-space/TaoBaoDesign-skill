---
name: taobao-menswear-designer
description: Generate complete Taobao men's apparel detail-page PNG sets from uploaded product images or a product-image directory using the bundled Brand Template V2. Use when Codex must identify a menswear product, extract image-supported selling points, select 2–3 non-redundant Detail templates, generate Detail pages, allocate unused full-model images into two-image Model pages, and return or copy the finished 1440px PNG set. Do not rescan or reinterpret templates unless the user explicitly issues “Template Version Upgrade”.
---

# Taobao Menswear Designer

执行完整淘宝男装详情页生产流程。全程自动推进，不询问下一步，不等待逐项确认。

## 固定资源

- 将 `references/template-index-v2.md` 作为唯一模板理解依据。
- 使用 `assets/template-v2/` 中的模板原文件。
- 禁止重新扫描、学习或修改模板理解，除非用户明确发送 `Template Version Upgrade`。
- 收到升级命令时，重新扫描用户指定的完整模板目录，更新模板资产、版本索引和本技能引用，再执行后续商品任务。

## 输入

接受以下任一方式：

1. 用户直接上传商品图片。
2. 用户提供商品图片目录；读取目录内全部常见图片文件。

用户提供输出目录时，将全部成品复制至该目录。未提供输出目录时，将成品保存在当前工作区的 `outputs/` 并直接返回文件链接。不要因缺少输出目录而提问。

## 自动工作流

### 1. 建立图片清单

为每个原始图片文件建立唯一记录：

- 文件路径或附件标识
- 尺寸与清晰度
- 商品颜色
- 正面、背面、侧面或其他角度
- 全身/完整人物图或局部图
- 可见设计元素
- 使用状态：`unused`、`detail`、`model`

图片使用状态按“原始文件”统计。对同一文件的不同裁切仍视为同一张图片。

### 2. 分析商品

只依据图片中的真实可见信息识别：

- 品类、颜色、版型、风格、适用穿着季节
- 印花、刺绣、LOGO、口袋、纽扣、拉链、车线
- 领口、袖口、肩线、下摆、正背面设计、面料可见纹理

不得虚构或推断无法确认的成分、工艺和性能。禁止无依据写入纯棉、防水、防晒、速干、抗菌、不起球、不掉胶、不开裂等信息。

### 3. 提炼文案

生成：

- 商品标题
- 导购标题
- 6 条不机械重复的卖点
- 每个入选模块的标题和简短描述

优先从设计、版型、视觉、穿搭、细节、正背面关系和可见工艺表达。每个 Detail 页面只表达一个独立核心卖点。

### 4. 选择 Detail 模板

先读取 `references/template-index-v2.md`，再从 6 个 Detail 模板中选择最匹配的 2–3 个。

选择必须满足：

- 优先表达商品最明显且有图片支撑的特点。
- 不选择职责重复的模板。
- 不让多个页面重复同一卖点。
- 模板所需图片或事实不足时，跳过该模板。
- 不为填满模板虚构颜色、背面设计、材质或工艺。

### 5. 分配并生成 Detail 页面

- 为每个入选模板分配不同原始图片。
- Detail 使用过的原始图片标记为 `detail`，不得再次用于其他 Detail 页面或 Model 页面。
- 允许裁切、放大和居中以突出真实细节。
- 禁止改变商品颜色、结构、图案或 LOGO；禁止新增、删除或生成衣服元素。
- 保持模板布局、字体层级、留白、边框、背景和品牌视觉。
- 输出命名为 `detail_01.png`、`detail_02.png`、`detail_03.png`。

### 6. 筛选并生成 Model 页面

仅从状态为 `unused` 的图片中筛选：

- 人物主体清晰
- 人物与服装完整
- 构图自然
- 画质高
- 非局部特写、非印花/LOGO/领口/袖口放大图

按画质、完整度、角度和姿势排序，取不超过合格数量的最大偶数。每 2 张组成一页：

- 第一页：`model_title` + `model_detail`
- 后续页：仅 `model_detail`
- `model_title` 在整套详情页中只能出现一次
- 每页必须恰好包含 2 张不同原始模特图
- 只调整图片大小和位置以保证人物完整；禁止修改模板结构、留白、字体、装饰和背景

输出命名为 `model_01.png`、`model_02.png`，依次递增。

若合格剩余模特图不足 2 张，先重新优化 Detail 图片分配，尽量保留两张完整人像。仍不足时，不生成虚假模特图；输出可完成的真实页面，并明确记录输入素材不足。

### 7. 输出与清单

所有页面必须：

- PNG 格式
- 宽度 1440px
- 按模板比例确定高度
- 使用无损输出
- 文字清晰
- 图片不拉伸

同时写出 `delivery-manifest.json`：

```json
{
  "templateVersion": "V2",
  "detailPages": [
    {
      "file": "detail_01.png",
      "template": "template_06.png",
      "sellingPoint": "独立卖点",
      "sourceImages": ["原始图片标识"]
    }
  ],
  "modelPages": [
    {
      "file": "model_01.png",
      "hasModelTitle": true,
      "sourceImages": ["原始图片A", "原始图片B"]
    }
  ]
}
```

### 8. 完成前强制校验

运行：

```text
node scripts/validate-delivery.mjs <输出目录>
```

校验失败时继续修正，不得提前结束。只有以下条件全部满足才交付：

- Detail 为 2–3 页
- 所有页面宽度为 1440px
- 所有页面为 PNG
- 每个 Model 页面有 2 张不同图片
- 第一张 Model 页面包含 `model_title`
- 后续 Model 页面不包含 `model_title`
- 原始图片不重复分配
- Detail 卖点不重复
- 清单文件与实际输出一致

## 交付

直接返回生成图片链接；若用户指定输出目录，同时复制全部 PNG 和 `delivery-manifest.json` 至该目录。简要报告 Detail 页数、Model 页数与输出位置，不询问后续步骤。
