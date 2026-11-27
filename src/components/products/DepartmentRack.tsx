import DepartmentBay from './DepartmentBay'

type DepartmentRackProps = {
  categories: string[]
}

// Od "md" przęsła stoją obok siebie, tyle kolumn, ile działów; na telefonie to niskie wiersze
const DepartmentRack = ({ categories }: DepartmentRackProps) => (
  <nav aria-label="Departments" className="mt-6 lg:mt-8">
    <ul className="grid gap-2 md:auto-cols-fr md:grid-flow-col md:gap-3">
      {categories.map((category) => (
        <li key={category} className="min-w-0">
          <DepartmentBay category={category} />
        </li>
      ))}
    </ul>
  </nav>
)

export default DepartmentRack
