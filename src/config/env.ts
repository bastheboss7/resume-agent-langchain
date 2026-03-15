interface AppEnv {
  nodeEnv: string;
  port: number;
}

export function getEnv(): AppEnv {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 3000),
  };
}
