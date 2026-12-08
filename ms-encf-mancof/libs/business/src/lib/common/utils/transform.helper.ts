
export const transformCapitalCaseToUnderScoreCase = (value: string) => {
    return value.replace(/(?:^|\.?)([A-Z])/g, function (x,y){return "_" + y.toLowerCase()}).replace(/^_/, "").toUpperCase()
}
