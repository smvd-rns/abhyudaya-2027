import { Card, CardText, CardTitle, cardGrid } from './Card';
import Container from './Container';
import { Reveal } from './Reveal';
import Section from './Section';
import SectionHead from './SectionHead';
import SponsorMarquee from './SponsorMarquee';
import { sponsors } from './data';

const open = ['Title sponsor', 'Associate sponsors', 'Partners'];

export default function Sponsors() {
  return (
    <Section id="sponsors">
      <Container>
        <SectionHead old title="Our sponsors" sub="Backed by people who back youth." />
        {sponsors.length ? (
          <Reveal delay={0.1}>
            <SponsorMarquee items={sponsors} />
          </Reveal>
        ) : (
          <div className={cardGrid}>
            {open.map((t) => (
              <Card key={t}>
                <CardTitle>{t}</CardTitle>
                <CardText>Open</CardText>
              </Card>
            ))}
          </div>
        )}
      </Container>
    </Section>
  );
}
