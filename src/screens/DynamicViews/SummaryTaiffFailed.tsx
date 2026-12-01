import { useConnect } from '../../features/connect/lib/ConnectProvider.tsx';
import Layout from '../../shared/ui/Layout/Layout.tsx';
import MainHeading from '../../shared/ui/MainHeading/MainHeading.tsx';
import ButtonBig from '../../shared/ui/ButtonBig/ButtonBig.tsx';
import Box from '../../shared/ui/Box/Box.tsx';
import FooterActions from '../../shared/ui/FooterActions/FooterActions.tsx';
import { submitAction } from '../../features/connect/lib/service.ts';
import Typography from '../../shared/ui/Typography/Typography.tsx';
import InfoMessage from '../../shared/ui/InfoMessage/InfoMessage.tsx';
import CloudOffIcon from '../../shared/ui/icons/CloudOffIcon.tsx';
import { postToHost } from '../../shared/lib/host.ts';

export const SummaryTaiffFailed = () => {
    const { action, proceed } = useConnect<'tariff_connection_failed'>();

    const handleEdit = () => {
        proceed(
            submitAction({
                route: action.route,
                type: 'submit',
                connect_token: action.connect_token,
                action: 'EDIT',
            })
        )
    }

    // EDIT is not among the actions the API offers on this route (DISCONNECT, RECONNECT, CLOSE),
    // and pressing it here showed an error. Offer it only when the API lists it.
    const canEdit = (action.actions as string[] | undefined)?.includes('EDIT') ?? false;

    // The primary button: it clears the broken connection so the person can connect again.
    const handleDisconnect = () => {
        // Embedded, Start again returns to the app, which offers Try again and its own tariff list.
        if (postToHost({ action: 'close', outcome: 'cancelled', fp_cot: action.connect_token })) {
            return;
        }
        proceed(
            submitAction({
                route: action.route,
                type: 'submit',
                connect_token: action.connect_token,
                action: 'DISCONNECT',
            })
        )
    }

    return (
        <Layout
            component={'main'}
            noValidate
            footer={
                <FooterActions variant={'secondary'} transparent={false}>
                    {canEdit && (
                        <ButtonBig label={'Edit tariff'} type='button' variant={'link'} size={'small'} onClick={handleEdit} />
                    )}
                    <ButtonBig label={'Start again'} type='button' size={'small'} onClick={handleDisconnect} />
                </FooterActions>
            }>
            <MainHeading text='Reconnect your tariff' />
            <Box mt={16} rg={24} pb={30} d={'column'} f={1} ai={'center'} jc={'space-between'}>
                <InfoMessage severity={'error'}>
                    <Box pb={30} jc={'center'} d={'row'}>
                        <CloudOffIcon color={'var(--color-fill-red)'} width={40} height={40} />
                    </Box>
                    <Typography color='black' variant='button__forms24_book'>
                        We've lost the connection to your tariff, so we can't get your prices. <br /><br />
                        Tap Start again to connect it again.
                    </Typography>
                </InfoMessage>
            </Box>
        </Layout>
    );
}
