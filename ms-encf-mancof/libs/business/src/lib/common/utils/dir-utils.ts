import { Injectable } from "@nestjs/common";
import { join } from "path";

import { globSync } from 'glob';
import { existsSync } from "fs";


@Injectable()
export class DirUtils {

  /**
   *
   */
  constructor() {

  }
  /**
   * Obtiene el folder root
   */
  getRoot() {
    let [distDir] = globSync("dist", { ignore: ["node_modules"], absolute: true });
    if (existsSync(distDir) == false) {
      [distDir] = globSync("dist/..", { ignore: ["node_modules"], absolute: true });
    }

    return distDir;
  }

  /**
   * Obtiene el folder shared
   */
  getShared(filePathToJoin?) {
    let paths = [this.getRoot(), `shared`]

    filePathToJoin && (paths = [...paths, filePathToJoin]);

    const result = join(...paths);
    return result;
  }

}
