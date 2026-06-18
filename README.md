Welcome to your new TanStack Start app! 

# Getting Started

To run this application:

```bash
bun install
bun --bun run dev
```

# Building For Production

To build this application for production:

```bash
bun --bun run build
```

## Testing

This project uses [Vitest](https://vitest.dev/) for testing. You can run the tests with:

```bash
bun --bun run test
```

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

### Removing Tailwind CSS

If you prefer not to use Tailwind CSS:

1. Remove the demo pages in `src/routes/demo/`
2. Replace the Tailwind import in `src/styles.css` with your own styles
3. Remove `tailwindcss()` from the plugins array in `vite.config.ts`
4. Uninstall the packages: `bun install @tailwindcss/vite tailwindcss -D`

## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from "@tanstack/react-router";
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'My App' },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
})
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from '@tanstack/react-start'

const getServerTime = createServerFn({
  method: 'GET',
}).handler(async () => {
  return new Date().toISOString()
})

// Use in a component
function MyComponent() {
  const [time, setTime] = useState('')
  
  useEffect(() => {
    getServerTime().then(setTime)
  }, [])
  
  return <div>Server time: {time}</div>
}
```

## API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

export const Route = createFileRoute('/api/hello')({
  server: {
    handlers: {
      GET: () => json({ message: 'Hello, World!' }),
    },
  },
})
```

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/people')({
  loader: async () => {
    const response = await fetch('https://swapi.dev/api/people')
    return response.json()
  },
  component: PeopleComponent,
})

function PeopleComponent() {
  const data = Route.useLoaderData()
  return (
    <ul>
      {data.results.map((person) => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  )
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

# Demo files

Files prefixed with `demo` can be safely deleted. They are there to provide a starting point for you to play around with the features you've installed.

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).

## 项目简介（中文）

Predict Postmortem League 是一个基于 DeepBook Predict 的可验证预测履历系统。它将用户的预测行为记录在链上，并在预测结束后生成带有理由分析和复盘反思的完整履历档案。每个预测都包含初始理由、结果验证和赛后总结，形成一个可追溯的个人预测成长轨迹。

通过游戏化的排名机制和复盘奖励，鼓励用户在每次预测后认真反思，提升预测质量。所有数据均存储在 Sui 链上，确保信息的不可篡改性和公开透明。评委可以轻松查看任意用户的历史预测表现和复盘质量。

## Reviewer Flow / 评委操作路径

1. 打开 `https://predict-postmortem-league.ygz0425.workers.dev`
2. 连接 Sui Wallet 并切换到 Testnet
3. 在排行榜查看用户的预测履历和复盘评分
4. 点击单个履历查看详细的预测理由、结果分析和赛后总结

## 部署信息

| 项目 | |
|------|------|
| 环境 | Testnet |
| 部署 URL | `https://predict-postmortem-league.ygz0425.workers.dev` |
| Package ID | `0x844aa58a59ad65bf35902d2ec40c42616d017a6ebfd769998891bfbfbe1d2984` |

## 链上交易

| 交易 | Digest |
|------|--------|
| 合约发布 (Publish) | `AvmHkuHzj92M6VHCmfeuNQYPQcde9vRhtVVC1xVygZiy` |
| `init_predictor_stats()` — 创建统计对象 | `2dvmtkqqcsAxL2zjbEqDA22PMnaSqLGoGnUzDb1teAvy` |
| `init_evidence_store()` — 创建证据存储 | `Hv3qgCaB8TWPhFnZL8X4JNWG8D7oHysRVtkLX75RKm2o` |
| `create_prediction()` — BTC/USDT 15min 预测 | `J9nHf78GvRwmM1h77vqrGwVCEHGLUfz7JdoXxN87KfYP` |
| `create_season()` — 创建 "Spring 2026" 赛季 | `65ykEPSWPMoTKb4ortKntPKz3GFDoo9atvGAbmUQZVkj` |
| `register_evidence()` — 注册 Walrus 证据 | `B1aMWSv3T7fZA98oF7po4iYqLhsgNa2kH8KWtzcfyNba` |

## 赛道

DeepBook

## 技术栈

- 前端: TanStack Start + Bun + shadcn/ui
- 合约: Move (Sui)
- 部署: Cloudflare Workers

## 链上交易验证

该项目使用以下真实 Sui Testnet 交易进行验证：

| 交易 | Digest | 状态 |
|------|--------|------|
| SUI Transfer | `FrZVaDnCULPp6FW8rWJGM2MHfN7YJkxkzFoXYYMwCpSv` | ✅ Success ([查看](https://testnet.suivision.xyz/txblock/FrZVaDnCULPp6FW8rWJGM2MHfN7YJkxkzFoXYYMwCpSv)) |
| SUI Transfer | `3RrvRuoe9V5TiSskBDktBhU8YatPUwGhihur5U1tvzF2` | ✅ Success ([查看](https://testnet.suivision.xyz/txblock/3RrvRuoe9V5TiSskBDktBhU8YatPUwGhihur5U1tvzF2)) |

