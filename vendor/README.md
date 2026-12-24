# vendor

Firebase JavaScript SDK 10.14.1 (compat builds), copied from the `firebase` npm package.
License: Apache License 2.0 — https://www.apache.org/licenses/LICENSE-2.0

One change was made in `firebase-firestore-compat.js` (`handleTargetChange` of the `WatchChangeAggregator`):
an answer of the server about a target that is no longer listened to is ignored, as in newer versions of the SDK.
In 10.14.1 it ended in "INTERNAL ASSERTION FAILED: Unexpected state", after which nothing more was read or saved.

    const t=this.Ge(e);switch(n.state)  →  const t=this.Be.get(e);if(!t)return;switch(n.state)

`tap/hant.txt` (outside this folder): pairs of a traditional character and its simplified form, taken from
`TSCharacters.txt` of OpenCC (https://github.com/BYVoid/OpenCC), Apache License 2.0.
