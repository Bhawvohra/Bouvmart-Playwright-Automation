# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Skip to the content" [ref=e2] [cursor=pointer]:
    - /url: "#MainContent"
  - main [ref=e3]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - heading "bouwmaat-dev" [level=1] [ref=e7]
        - generic [ref=e8]: This store is password protected. Enter the password to view the store.
        - generic [ref=e10]:
          - generic [ref=e11]:
            - generic [ref=e12] [cursor=pointer]: Enter password
            - textbox "Enter password" [ref=e13]
          - button "Enter" [ref=e14] [cursor=pointer]: Enter
      - generic [ref=e15]:
        - text: Are you the store owner?
        - link "Log in here" [ref=e16] [cursor=pointer]:
          - /url: /admin
```