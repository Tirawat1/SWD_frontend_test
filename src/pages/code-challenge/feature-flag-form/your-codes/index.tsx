import Header from '#/components/features/header'
import { FeatureFlagEditor } from '#/features/feature-flag/components/feature-flag-editor'

function YourCode() {
  return (
    <section>
      <Header
        title="Feature Flag Editor"
        subTitle="Build a GoFeatureFlag config — variations, nested targeting rules and a default rule — with a live JSON preview."
      />
      <FeatureFlagEditor />
    </section>
  )
}

export default YourCode
