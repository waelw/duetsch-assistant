import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <SignIn
      appearance={{
        layout: { logoImageUrl: '/logo.png', logoPlacement: 'inside', animations: true, logoLinkUrl: '/' },
        baseTheme: {
          __type: 'prebuilt_appearance'
        },
        elements: {
          footerAction__signUp: {
            '&': {
              display: 'none'
            }
          },
          footerAction__signIn: {
            '&': {
              display: 'none'
            }
          },
          formButtonPrimary: {
            '&': {
              backgroundColor: 'var(--primary)',
              color: 'var(--primary-foreground)',
              border: '1px solid var(--primary)',
              boxShadow: 'none !important'
            },
            '&:hover': {
              backgroundColor: 'var(--primary)',
              color: 'var(--primary-foreground)'
            }
          },
          header: {
            '&': { gap: 8 }
          },
          card: {
            '&': { gap: 8 }
          },
          form: {
            '&>div:first-of-type': { gap: 8 },
            '&': { gap: 8 }
          },
          main: {
            '&': { gap: 8 }
          }
        }
      }}
    />
  )
}
