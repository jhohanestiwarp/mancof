import { registerAs, ConfigType } from "@nestjs/config";


const config = registerAs('redis', function () {

  const result = {
    host: process.env["CACHE_HOST"] || process.env["REDIS_HOST"],
    port: +process.env["CACHE_PORT"] || 6379,
    pwd: process.env["CACHE_PASSWORD"] || process.env["REDIS_PWD"],
    ttl: +process.env["CACHE_REDIS_DATABASE_TTL"] || 36000,
    usePwd: (process.env["CACHE_USE_PASSWORD"]) ? process.env["CACHE_USE_PASSWORD"] == "true" : true,
    ssl: process.env["CACHE_SSL"] == "true" || process.env["CACHE_SECURE"] == "true",
    secure: process.env["CACHE_SSL"] == "true" || process.env["CACHE_SECURE"] == "true",
    clusterMode: process.env["IS_CLUSTER"] == "true" || process.env["CACHE_CLUSTER_MODE"] == "true",
    keyDefaultExp: (process.env["KEY_DEFAULT_EXP"]) ? +process.env["KEY_DEFAULT_EXP"] : +process.env["REDIS_EX"],
    natMap: (process.env["CACHE_NAT_MAP"] && JSON.parse(process.env["CACHE_NAT_MAP"])) || undefined,
    isCluster: process.env["IS_CLUSTER"] == "true" || process.env["CACHE_CLUSTER_MODE"] == "true"
  };

  return result;
});

export default config;

export const REDIS_ENV = config;

export type RedisConfigType = ConfigType<typeof config>;
