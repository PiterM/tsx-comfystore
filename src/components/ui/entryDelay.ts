// Kolejne elementy listy wchodzą co 80 ms, jak w makietach (klasa "animate-entry")
export const entryDelay = (index: number) => ({ animationDelay: `${index * 80}ms` })
