import PageContainer from '../components/ui/PageContainer'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const About = () => {
  useDocumentTitle('About')

  return (
    <PageContainer as="section" className="py-16">
      <h1 className="flex flex-wrap items-center gap-3 font-display text-4xl font-bold text-tertiary sm:text-5xl dark:text-primary">
        {/* Spacja oddziela słowa dla czytników ekranu; odstęp na ekranie daje "gap-3" */}
        We love{' '}
        <span className="rounded-lg bg-secondary px-4 py-2 font-display font-extrabold tracking-wide text-accent">
          comfy
        </span>
      </h1>
      <p className="mt-8 max-w-3xl font-sans leading-relaxed text-surface dark:text-primary/70">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Nesciunt, eligendi culpa
        voluptatibus expedita necessitatibus tenetur hic, suscipit ullam doloribus odit dicta quas
        perferendis! Iure, doloremque deleniti aliquam hic sint libero, beatae possimus veritatis
        eum placeat asperiores reiciendis sed similique provident.
      </p>
    </PageContainer>
  )
}

export default About
