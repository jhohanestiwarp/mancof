export type ECFType ={ 
    businessName: string, 
    docId: string, 
    issuanceDate: string, 
    typeOfIncomeId: number, 
    typeTaxReceiptId: number, 
    paymentType: number, 
    items: {
        quantity: number, 
        itemName: string, 
        amount: number, 
        billingIndicator: boolean, 
        retainedVAT?: number
    }[]
}