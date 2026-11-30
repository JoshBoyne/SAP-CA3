export function formatDate(value){
    if(!value) return '';
    return new Date(value).toLocaleString(undefined,{
        dataStyle: 'medium',
        timeStyle: 'short',
    });
}