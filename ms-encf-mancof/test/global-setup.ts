import path from "path";

export default async (): Promise<void> => {
  process.env.SQL_SCRIPT_PATH = path.join(__dirname, '/mock/scripts/');
  process.env.APAP_P12_PASSPHRASE = "hector0390";
};
