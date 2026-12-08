const getDayOfYear = (date = new Date()) => {
    const timestamp1 = Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
    );
    const timestamp2 = Date.UTC(date.getFullYear(), 0, 0);

    const differenceInMilliseconds = timestamp1 - timestamp2;

    const differenceInDays = differenceInMilliseconds / 1000 / 60 / 60 / 24;

    return differenceInDays;
};

export const Captcha = (canitdad = 15, type = 'default') => {
    let ran = 0;
    let cad = '';
    const characters = {
        default: 'ABCDEFGHIJKLMNPQRSTUVWXYZadabcdefghijklmnopqrstuvwxyz123456789',
        upper: 'ABCDEFGHIJKLMNPQRSTUVWXYZ',
        lower: 'ABCDEFGHIJKLMNPQRSTUVWXYZ'.toLowerCase(),
        number: '123456789',
    };
    let str = characters.default;

    switch (type) {
        case 'upper':
        str = characters.upper;
        break;
        case 'lower':
        str = characters.lower;
        break;
        case 'number':
        str = characters.number;
        break;
        case 'alphaWithDayYear':
        cad =
            new Date().getFullYear().toString().substring(2, 4) +
            '' +
            getDayOfYear().toString().padStart(3, '0');
        if (canitdad <= cad.length) {
            canitdad += 10 - canitdad;
        } else {
            canitdad = canitdad - cad.length;
        }
        break;
        case 'upperWithDayYear':
        str = characters.upper;
        cad =
            new Date().getFullYear().toString().substring(2, 4) +
            '' +
            getDayOfYear().toString().padStart(3, '0');
        if (canitdad <= cad.length) {
            canitdad += 10 - canitdad;
        } else {
            canitdad = canitdad - cad.length;
        }
        break;
        case 'lowerWithDayYear':
        str = characters.lower;
        cad =
            new Date().getFullYear().toString().substring(2, 4) +
            '' +
            getDayOfYear().toString().padStart(3, '0');
        if (canitdad <= cad.length) {
            canitdad += 10 - canitdad;
        } else {
            canitdad = canitdad - cad.length;
        }
        break;
        case 'numberWithDayYear':
        str = characters.lower;
        cad =
            new Date().getFullYear().toString().substring(2, 4) +
            '' +
            getDayOfYear().toString().padStart(3, '0');
        if (canitdad <= cad.length) {
            canitdad += 10 - canitdad;
        } else {
            canitdad = canitdad - cad.length;
        }
        break;
    }

    for (let i = 0; i < canitdad; i++) {
        ran = Math.floor(Math.random() * (str.length - 1));
        cad += str[ran];
    }

    return cad;
};