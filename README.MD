# Nestia Paginate

[![npm version](https://img.shields.io/npm/v/nestia-paginate.svg)](https://www.npmjs.com/package/nestia-paginate)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Nestia Compatible](https://img.shields.io/badge/Nestia-Compatible-blueviolet)](https://nestia.io)

A lightweight, strictly typed pagination library for **NestJS**, specifically designed for the **Nestia** (Typia) and **TypeORM** ecosystem.

## 🌟 Why Nestia Paginate?

Most pagination libraries rely on complex decorators or class-transformers that break Swagger generation in Nestia or lead to the dreaded `Unable to render this definition` error in OpenAPI.

**Nestia Paginate** solves this by using pure TypeScript interfaces that Nestia converts into high-performance validators and clean, standard-compliant OpenAPI 3.0/3.1 documentation.

### Key Features:
- ✅ **Full Nestia Integration**: Designed to work seamlessly with `@TypedQuery`.
- ✅ **Deep Filtering**: Built-in support for nested relations (e.g., `user.company.id`).
- ✅ **TypeORM Adapter**: Automatically handles `Repository` or `SelectQueryBuilder` transformation.
- ✅ **Strict Validation**: Powered by `typia` for lightning-fast runtime validation.
- ✅ **Global Search**: Grouped `OR` search across multiple columns using TypeORM Brackets.

---

## ⚙️ Installation

```bash
npm install nestia-paginate
# or
yarn add nestia-paginate
```
---

## 📄 License
- This project is licensed under the ISC License. Free for use in commercial projects.
