const SetRelation = function() {
    return function(target: any, propertyKey: string) { 
      if (target['dbrelations']) target['dbrelations'].push(propertyKey)
      else 
        Object.defineProperty(target, 'dbrelations', {
          value: [propertyKey]
        });
    }
}
export default SetRelation