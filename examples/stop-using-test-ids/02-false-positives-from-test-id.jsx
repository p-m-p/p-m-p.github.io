export function ViewTermsButton({ handleShowDialog }) {
  return (
    // #region button
    <div
      data-testid="view-terms-button"
      class="btn btn-outlined"
      onClick={handleShowDialog}>
      View terms and conditions
    </div>
    // #endregion
  );
}
